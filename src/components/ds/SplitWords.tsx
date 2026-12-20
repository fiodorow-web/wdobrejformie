import { Fragment } from 'react';
import styles from './SplitWords.module.css';

/**
 * A headline whose words rise out of a mask one after another on desktop.
 *
 * The words stay ordinary text with ordinary spaces between them, so search
 * engines, screen readers and copy-paste see the same sentence as before. When
 * they move is decided by whatever holds them: a Reveal (data-reveal), the page
 * header or the hero slider. On phones the spans are inline and do nothing.
 */
export function SplitWords({ children }: { children: string }) {
  return children.split(' ').map((word, index) => (
    <Fragment key={index}>
      {index > 0 && ' '}
      <span className={styles.mask}>
        <span className={styles.word} data-word="" style={{ ['--word' as string]: index }}>
          {word}
        </span>
      </span>
    </Fragment>
  ));
}
