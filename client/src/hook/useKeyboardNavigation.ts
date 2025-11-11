import { useCallback, useRef } from 'react';

interface UseKeyboardNavigationProps {
  onEnter?: () => void;
  onNext?: () => void;
  onPrevious?: () => void;
}

export function useKeyboardNavigation({ onNext, onPrevious }: UseKeyboardNavigationProps = {}) {
  const inputRefs = useRef<Map<string, HTMLInputElement | HTMLTextAreaElement>>(new Map());

  const registerInput = useCallback((id: string, element: HTMLInputElement | HTMLTextAreaElement | null) => {
    if (element) {
      inputRefs.current.set(id, element);
    } else {
      inputRefs.current.delete(id);
    }
  }, []);

  const registerTextArea = useCallback((id: string, element: HTMLTextAreaElement | null) => {
    if (element) {
      inputRefs.current.set(id, element);
    } else {
      inputRefs.current.delete(id);
    }
  }, []);

  const focusNext = useCallback(
    (currentId: string) => {
      const refs = Array.from(inputRefs.current.entries());
      const currentIndex = refs.findIndex(([id]) => id === currentId);

      if (currentIndex !== -1 && currentIndex < refs.length - 1) {
        const nextElement = refs[currentIndex + 1][1];
        nextElement?.focus();
      } else if (onNext) {
        onNext();
      }
    },
    [onNext],
  );

  const focusPrevious = useCallback(
    (currentId: string) => {
      const refs = Array.from(inputRefs.current.entries());
      const currentIndex = refs.findIndex(([id]) => id === currentId);

      if (currentIndex > 0) {
        const previousElement = refs[currentIndex - 1][1];
        previousElement?.focus();
      } else if (onPrevious) {
        onPrevious();
      }
    },
    [onPrevious],
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent, inputId: string) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        if (event.shiftKey) {
          focusPrevious(inputId);
        } else {
          focusNext(inputId);
        }
      }
    },
    [focusNext, focusPrevious],
  );

  const handleSubmit = useCallback(
    (event: React.KeyboardEvent, inputId: string) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        focusNext(inputId);
      }
    },
    [focusNext],
  );

  return {
    registerInput,
    registerTextArea,
    handleKeyDown,
    handleSubmit,
    focusNext,
    focusPrevious,
  };
}
