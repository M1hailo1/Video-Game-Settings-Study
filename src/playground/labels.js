export function levelLabels(t, id) {
  const labels = t(`settings.${id}.levels`, { returnObjects: true })
  // the lake is flat, so games draw it with a mirror camera instead of tracing rays
  return id === 'reflections' ? [...labels.slice(0, 3), t('playground.mirror')] : labels
}
