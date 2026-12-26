import React from 'react';
import { LegalModal as SharedLegalModal, type LegalTab } from '@suppenstudios/ui';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'impressum' | 'datenschutz' | 'tmdb';
}

export const LegalModal: React.FC<LegalModalProps> = ({ isOpen, onClose, initialTab = 'impressum' }) => {
  const mappedTab: LegalTab = initialTab === 'datenschutz' ? 'datenschutz' : 'impressum';

  return (
    <SharedLegalModal
      isOpen={isOpen}
      onClose={onClose}
      initialTab={mappedTab}
      appName="Movie-Bite"
      extraAttribution={
        <div className="pt-2 border-t border-white/10">
          <h4 className="font-semibold text-ink-primary">TMDB Attribution</h4>
          <p className="text-xs text-ink-muted mt-1">
            This product uses the TMDB API but is not endorsed or certified by TMDB.
          </p>
        </div>
      }
    />
  );
};
