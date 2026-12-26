import React, { useState } from 'react';
import { X, Copy, Check, QrCode, MessageCircle } from 'lucide-react';
import { soundFx } from '../services/soundEffects.js';

interface ShareModalProps {
  roomCode: string;
  isOpen: boolean;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ roomCode, isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const shareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}${window.location.pathname}?room=${roomCode}`
    : `https://movie-bite.suppenstudios.work/?room=${roomCode}`;

  const handleCopy = () => {
    soundFx.playPop();
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(`Komm in meinen Movie-Bite Raum (${roomCode}) und stimme mit ab, was wir heute schauen:\n${shareUrl}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(shareUrl)}&color=F6F1EA&bgcolor=16181D`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div
        className="fixed -inset-10 bg-black/80 cursor-pointer"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-md glass-panel rounded-xl p-6 border-ink-primary/15">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-ink-muted hover:text-ink-primary rounded-lg bg-theater-950 hover:bg-theater-850 border border-ink-primary/10 transition-colors"
          aria-label="Schließen"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex p-2.5 rounded-lg bg-cinema-red/10 border border-cinema-red/40 text-cinema-red mb-3">
            <QrCode className="w-6 h-6" />
          </div>
          <h3 className="font-display font-bold text-2xl text-ink-primary">Freunde einladen</h3>
          <p className="font-serif text-sm text-ink-muted mt-1">
            Teile den Link oder lass deine Freunde den QR-Code scannen.
          </p>
        </div>

        {/* QR Code */}
        <div className="flex flex-col items-center justify-center p-4 rounded-lg bg-theater-950 border border-ink-primary/10 mb-5">
          <div className="p-2.5 bg-theater-900 rounded-lg border border-ink-primary/10">
            <img
              src={qrUrl}
              alt="Room QR Code"
              className="w-40 h-40 rounded object-contain"
              loading="lazy"
            />
          </div>
          <div className="mt-4 flex items-center gap-2.5">
            <span className="font-mono text-[10px] text-ink-muted uppercase tracking-widest">Raumcode:</span>
            <span className="cinema-ticket-badge font-mono text-base font-bold text-cinema-gold tracking-[0.2em] tabular-nums px-4 py-1">
              {roomCode}
            </span>
          </div>
        </div>

        {/* Copy Link Input */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="w-full bg-theater-950 border border-ink-primary/15 rounded-lg px-3.5 py-2.5 text-xs text-ink-secondary font-mono focus:outline-none focus:border-cinema-red select-all"
            />
            <button
              onClick={handleCopy}
              className={`px-4 py-2.5 rounded-lg font-semibold text-xs flex items-center gap-1.5 shrink-0 border transition-colors ${
                copied
                  ? 'bg-cinema-green/15 text-cinema-green border-cinema-green/40'
                  : 'bg-cinema-red hover:bg-cinema-red-hover text-ink-primary border-cinema-red'
              }`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Kopiert!' : 'Kopieren'}</span>
            </button>
          </div>

          <button
            onClick={handleWhatsApp}
            className="w-full py-2.5 rounded-lg bg-cinema-green/15 hover:bg-cinema-green/25 border border-cinema-green/40 text-cinema-green text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Über WhatsApp teilen</span>
          </button>
        </div>
      </div>
    </div>
  );
};
