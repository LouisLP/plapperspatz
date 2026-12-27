<template>
  <span class="tag"><slot /></span>
</template>

<style scoped>
.tag {
  padding-inline: var(--gap-inline);
  background: var(--color-surface-muted);
  border-radius: var(--radius-control);
  color: var(--color-text-muted);
  font-size: var(--text-small);
  font-weight: 700;
}
</style>
