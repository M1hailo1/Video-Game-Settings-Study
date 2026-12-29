import { useId } from 'react'
import styles from './OptionGroup.module.css'

// roughly the width of the longest word, so that a button never has to break one
const longestWord = (options) =>
  Math.max(
    ...options.flatMap(({ label }) => String(label).split(/[\s\u00ad-]/)).map((w) => w.length),
  )

function OptionGroup({ label, options, value, onChange, disabled = false, hint, columns }) {
  const name = useId()

  return (
    <fieldset className={styles.group} disabled={disabled}>
      <legend className={styles.label}>{label}</legend>
      <div
        className={styles.options}
        style={{
          '--word': `${longestWord(options) * 0.51}rem`,
          '--columns': columns,
          '--least': columns ? '0px' : '72px',
        }}
      >
        {options.map((option) => (
          <label key={option.value} className={styles.option}>
            <input
              type="radio"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {hint && <p className={styles.hint}>{hint}</p>}
    </fieldset>
  )
}

export default OptionGroup
