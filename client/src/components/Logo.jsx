import { useState } from 'react';
import { Sweety } from './Sweety.jsx';

/** The logo keeps still next to the page's own Sweety, and greets whoever points at it. */
export function Logo() {
  const [isGreeting, setIsGreeting] = useState(false);
  return (
    <span
      className="logo"
      onPointerEnter={() => setIsGreeting(true)}
      onPointerLeave={() => setIsGreeting(false)}
    >
      <Sweety size={40} isLively={false} mood={isGreeting ? 'happy' : 'calm'} />
      Sweety
    </span>
  );
}
