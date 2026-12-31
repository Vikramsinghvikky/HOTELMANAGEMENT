import fs from 'node:fs';
import path from 'node:path';

const vegFile = fs.readFileSync(path.resolve('src/data/vegMedia.js'), 'utf8');
const nonVegFile = fs.readFileSync(path.resolve('src/data/nonVegMedia.js'), 'utf8');
const sharedFile = fs.readFileSync(path.resolve('src/data/sharedRefreshmentsMedia.js'), 'utf8');

const urlRegex = /https:\/\/[^\s'"]+/g;
const vegUrls = new Set(vegFile.match(urlRegex) || []);
const nonVegUrls = new Set(nonVegFile.match(urlRegex) || []);
const sharedUrls = new Set(sharedFile.match(urlRegex) || []);

const vegNonVegOverlap = [...vegUrls].filter((u) => nonVegUrls.has(u));
const sharedNonVegOverlap = [...sharedUrls].filter((u) => nonVegUrls.has(u));

if (vegNonVegOverlap.length > 0 || sharedNonVegOverlap.length > 0) {
  console.error('❌ Overlapping image URLs found:');
  vegNonVegOverlap.forEach((u) => console.error('  [VEG vs NON-VEG]', u));
  sharedNonVegOverlap.forEach((u) => console.error('  [SHARED vs NON-VEG]', u));
  process.exit(1);
}

console.log(
  `✅ Diet image audit passed! ${vegUrls.size} Veg URLs, ${nonVegUrls.size} Non-Veg URLs, ${sharedUrls.size} Shared Refreshment URLs, 0 overlaps.`
);
