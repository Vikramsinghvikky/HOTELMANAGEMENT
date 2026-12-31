import React, { useState } from 'react';
import { Star, ExternalLink } from 'lucide-react';
import { api } from '../services/api';

export function ReviewModal({ tableNumber, onRestart }) {
  const [rating, setRating] = useState(5);
  const [tags, setTags] = useState(['Tasty food']);
  const [submitted, setSubmitted] = useState(false);

  const googleReviewUrl =
    import.meta.env.VITE_GOOGLE_REVIEW_URL || 'https://g.page/r/tikka-house-review';
  const ratingLabels = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];
  const chips = ['Tasty food', 'Fast service', 'Great ambience'];

  const toggleChip = (chip) => {
    setTags((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]
    );
  };

  const handleSubmit = async () => {
    await api
      .submitReview({ table_no: tableNumber, rating, tags })
      .catch(() => {});
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#160808]/90 backdrop-blur-md flex items-center justify-center p-6 text-center">
      <div className="max-w-md w-full rounded-3xl bg-[#FBF8F4] border-2 border-[#D4A843] p-8 shadow-2xl flex flex-col gap-4 text-[#1A0A0A]">
        <h2 className="font-display text-3xl text-[#981122] uppercase">
          How was your meal at Tikka House?
        </h2>
        <p className="text-xs text-stone-500">
          Table #{tableNumber} • Thank you for dining with us
        </p>

        <div className="flex items-center justify-center gap-2 my-1">
          {[1, 2, 3, 4, 5].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setRating(s)}
              className="p-1 cursor-pointer transition hover:scale-110"
            >
              <Star
                className={`w-8 h-8 ${
                  s <= rating ? 'fill-[#F1B434] text-[#981122]' : 'text-stone-300'
                }`}
              />
            </button>
          ))}
        </div>
        <span className="text-sm font-bold text-[#981122]">
          {ratingLabels[rating]}
        </span>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {chips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => toggleChip(chip)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                tags.includes(chip)
                  ? 'bg-[#F1B434] text-[#1A0A0A] border-[#981122]'
                  : 'bg-white text-stone-600 border-stone-300'
              }`}
            >
              {chip}
            </button>
          ))}
        </div>

        {!submitted ? (
          <button
            type="button"
            onClick={handleSubmit}
            className="w-full py-3 rounded-full bg-[#981122] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            Submit Feedback
          </button>
        ) : (
          <p className="text-sm font-bold text-emerald-700">
            ✓ Thank you for your feedback!
          </p>
        )}

        <a
          href={googleReviewUrl}
          target="_blank"
          rel="noreferrer"
          className="w-full py-3 rounded-full bg-[#F1B434] text-[#1A0A0A] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
        >
          <ExternalLink className="w-4 h-4" />
          Review us on Google
        </a>

        <button
          type="button"
          onClick={onRestart}
          className="text-xs text-stone-500 underline cursor-pointer mt-1"
        >
          Start New Table Session
        </button>
      </div>
    </div>
  );
}
