import React from 'react';
import type { MoodId } from '../types/kitchen';

export const MoodFaceIcon: React.FC<{ mood: MoodId; className?: string }> = ({
  mood,
  className = 'w-6 h-6',
}) => {
  switch (mood) {
    case 'happy':
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <circle cx="9.5" cy="11.5" r="1.4" fill="#42483F" />
          <circle cx="18.5" cy="11.5" r="1.4" fill="#42483F" />
          <path
            d="M9.5 16C10.5 18.2 12.2 19.2 14 19.2C15.8 19.2 17.5 18.2 18.5 16"
            stroke="#42483F"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'down':
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path d="M8.5 11.5L10.8 10.5" stroke="#42483F" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M19.5 11.5L17.2 10.5" stroke="#42483F" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="9.8" cy="12.6" r="1.1" fill="#42483F" />
          <circle cx="18.2" cy="12.6" r="1.1" fill="#42483F" />
          <path
            d="M10.5 18.2C11.6 16.7 12.8 16.2 14 16.2C15.2 16.2 16.4 16.7 17.5 18.2"
            stroke="#42483F"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M18.8 15.1C18.8 15.1 19.8 16.5 19.8 17.2C19.8 17.8 19.3 18.2 18.8 18.2C18.3 18.2 17.8 17.8 17.8 17.2C17.8 16.5 18.8 15.1 18.8 15.1Z"
            fill="#6C91B4"
          />
        </svg>
      );
    case 'irritable':
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path d="M8.5 10.5L11.5 12.2" stroke="#42483F" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M19.5 10.5L16.5 12.2" stroke="#42483F" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="9.8" cy="13.2" r="1.1" fill="#42483F" />
          <circle cx="18.2" cy="13.2" r="1.1" fill="#42483F" />
          <path
            d="M10.5 18.4C11.7 16.9 12.8 16.4 14 16.4C15.2 16.4 16.3 16.9 17.5 18.4"
            stroke="#42483F"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'tired':
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path
            d="M8.2 12.2C9.2 13.1 10.5 13.1 11.5 12.2"
            stroke="#42483F"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M16.5 12.2C17.5 13.1 18.8 13.1 19.8 12.2"
            stroke="#42483F"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path d="M11.8 17.5H16.2" stroke="#42483F" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'calm':
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path
            d="M8.2 12.4C9.1 13.5 10.5 13.5 11.4 12.4"
            stroke="#42483F"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M16.6 12.4C17.5 13.5 18.9 13.5 19.8 12.4"
            stroke="#42483F"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M11 16.8C12 18 13 18.4 14 18.4C15 18.4 16 18 17 16.8"
            stroke="#42483F"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
  }
};

export const TomatoIllustration: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M16 7.5C16 7.5 14 4.5 11.5 5.2C13 6.5 13.8 7.8 14.3 8.8"
      stroke="#5C7D4C"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16 8.2C16.8 6.2 18.8 4.8 20.8 5.4C19.5 6.8 18.2 7.8 17.3 8.8"
      stroke="#5C7D4C"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16 9C10.4 9 6.5 12.8 6.5 18C6.5 23.2 10.4 26.8 16 26.8C21.6 26.8 25.5 23.2 25.5 18C25.5 12.8 21.6 9 16 9Z"
      fill="#DF6D51"
    />
    <path
      d="M11 13.5C9.8 14.5 9.2 16 9.3 17.5"
      stroke="#F7B7A6"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      d="M13 9.3C14.5 10.4 17.5 10.4 19 9.3"
      stroke="#5C7D4C"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);
