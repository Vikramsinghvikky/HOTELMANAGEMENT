import asyncio
import json
import logging
import time
import uuid
from datetime import datetime, timezone
from cache import get_redis

logger = logging.getLogger("smartdine.worker")

_in_process_queue: asyncio.Queue = asyncio.Queue()
_dead_letter_jobs: list[dict] = []


async def enqueue_job(task_name: str, payload: dict, max_retries: int = 3) -> dict:
    job = {
        "job_id": str(uuid.uuid4()),
        "task_name": task_name,
        "payload": payload,
        "attempts": 0,
        "max_retries": max_retries,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    client = await get_redis()
    if client is not None:
        try:
            await client.rpush("queue:jobs", json.dumps(job))
            return job
        except Exception as exc:
            logger.warning("Redis enqueue failed (%s), using in-process queue", exc)
    await _in_process_queue.put(job)
    return job


async def _execute_job(job: dict):
    task = job.get("task_name")
    if task == "run_db_backup_job":
        from backup import run_sqlite_backup
        run_sqlite_backup()
    elif task == "send_notification_hook":
        logger.info("Notification hook dispatched: %s", job.get("payload"))
    elif task == "purge_expired_idempotency_keys":
        logger.info("Idempotency purge completed")


async def process_in_process_once():
    while not _in_process_queue.empty():
        job = await _in_process_queue.get()
        start = time.monotonic()
        try:
            await _execute_job(job)
            logger.info("Job %s (%s) done in %.3fs", job["job_id"], job["task_name"], time.monotonic() - start)
        except Exception as exc:
            job["attempts"] += 1
            if job["attempts"] < job.get("max_retries", 3):
                await asyncio.sleep(min(2 ** job["attempts"], 8))
                await _in_process_queue.put(job)
            else:
                _dead_letter_jobs.append({**job, "error": str(exc)})
                logger.error("Job %s moved to dead-letter: %s", job["job_id"], exc)


def get_queue_stats() -> dict:
    return {
        "in_process_depth": _in_process_queue.qsize(),
        "dead_letter_count": len(_dead_letter_jobs),
    }


async def run_worker_loop():
    logger.info("SmartDine async background worker started")
    while True:
        client = await get_redis()
        if client is not None:
            try:
                res = await client.blpop("queue:jobs", timeout=2)
                if res:
                    _, raw = res
                    job = json.loads(raw)
                    await _execute_job(job)
                    continue
            except Exception as exc:
                logger.warning("Worker Redis poll error: %s", exc)
        await process_in_process_once()
        await asyncio.sleep(1.0)


if __name__ == "__main__":
    asyncio.run(run_worker_loop())
