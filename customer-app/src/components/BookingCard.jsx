import React, { useState } from 'react';
import { Minus, Plus, CheckCircle2 } from 'lucide-react';
import { WokImg } from './WokImg';

const TIME_SLOTS = ['12:30', '13:00', '13:30', '19:00', '19:30', '20:00', '20:30', '21:00'];
const ZONES = ['Main Dining', 'The Bar', 'Wok Counter', 'Private Room'];

export function BookingCard({ cart }) {
  const [date, setDate] = useState('2026-12-31');
  const [timeSlot, setTimeSlot] = useState('19:30');
  const [guests, setGuests] = useState(2);
  const [zone, setZone] = useState('Main Dining');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const preOrderTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section id="book-table" className="w-full bg-[#FBF8F4] px-4 sm:px-8 py-14">
      <div
        className="max-w-4xl mx-auto rounded-3xl overflow-hidden shadow-2xl border border-[#C99035]/30"
        style={{
          background: 'linear-gradient(180deg, #1D0B0A 0%, #120606 100%)',
        }}
      >
        {/* Top Photo Strip */}
        <div className="relative h-48 sm:h-56 overflow-hidden">
          <WokImg
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80"
            alt="Diners raising cocktails"
            className="w-full h-full opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1D0B0A] via-[#1D0B0A]/40 to-transparent" />
          <h2 className="absolute bottom-4 left-6 sm:left-10 font-display text-5xl sm:text-6xl text-white uppercase">
            BOOK A TABLE<span className="text-[#981122]">.</span>
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-10 flex flex-col gap-6 text-white">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-white/70 block mb-2">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:border-[#C99035] focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-white/70 block mb-2">
                Guests
              </label>
              <div className="flex items-center gap-4 px-4 py-2 rounded-xl bg-white/5 border border-white/15 w-fit">
                <button
                  type="button"
                  onClick={() => setGuests((g) => Math.max(1, g - 1))}
                  className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-bold text-base w-6 text-center">{guests}</span>
                <button
                  type="button"
                  onClick={() => setGuests((g) => g + 1)}
                  className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Time Slot Pills */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-white/70 block mb-2">
              Time Slot
            </label>
            <div className="flex flex-wrap gap-2">
              {TIME_SLOTS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTimeSlot(t)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    timeSlot === t
                      ? 'bg-[#F1B434] text-[#1A0A0A]'
                      : 'bg-white/10 text-white/80 hover:bg-white/20'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Seating Zone Pills */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-white/70 block mb-2">
              Seating Zone
            </label>
            <div className="flex flex-wrap gap-2">
              {ZONES.map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZone(z)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                    zone === z
                      ? 'bg-[#981122] border-[#F1B434] text-white'
                      : 'bg-white/5 border-white/15 text-white/80 hover:bg-white/15'
                  }`}
                >
                  {z}
                </button>
              ))}
            </div>
          </div>

          {/* Contact Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:border-[#C99035] focus:outline-none text-sm"
            />
            <input
              type="tel"
              required
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:border-[#C99035] focus:outline-none text-sm"
            />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:border-[#C99035] focus:outline-none text-sm"
            />
          </div>

          <input
            type="text"
            placeholder="Special Request (allergies, anniversary, spice level...)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:border-[#C99035] focus:outline-none text-sm"
          />

          {/* Synced Pre-Order Box */}
          {cart.length > 0 && (
            <div className="p-4 rounded-xl bg-[#F1B434]/15 border border-[#F1B434]/40 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#F1B434] block">
                  Synced Table Pre-Order
                </span>
                <span className="text-xs text-white/80">
                  {cart.reduce((s, i) => s + i.qty, 0)} dishes attached to this booking
                </span>
              </div>
              <span className="font-display text-2xl text-[#F1B434]">
                ₹{preOrderTotal.toLocaleString()}
              </span>
            </div>
          )}

          {submitted ? (
            <div className="p-4 rounded-xl bg-emerald-900/40 border border-emerald-500 text-emerald-200 flex items-center justify-center gap-2 text-sm font-semibold">
              <CheckCircle2 className="w-5 h-5" />
              Table Requested for {guests} Guests at {timeSlot} ({zone})!
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-[#F1B434] hover:brightness-110 text-[#1A0A0A] text-xs font-bold tracking-wider uppercase shadow-lg cursor-pointer"
              >
                REQUEST MY TABLE
              </button>
              <button
                type="button"
                className="w-full py-2.5 rounded-full border border-white/20 text-white/75 hover:text-white text-xs font-bold tracking-wider uppercase cursor-pointer"
              >
                BOOK 3D VIEW
              </button>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
