import type { ProjectType } from '../config/business'
import { projectTypes } from '../config/business'

type ProjectSelectorProps = {
  value: ProjectType
  onChange: (value: ProjectType) => void
}

export function ProjectSelector({ value, onChange }: ProjectSelectorProps) {
  const focusType = (type: ProjectType) => {
    onChange(type)
    window.setTimeout(() => document.querySelector<HTMLButtonElement>(`[data-project-type="${type}"]`)?.focus(), 0)
  }
  const moveSelection = (type: ProjectType, direction: number) => {
    const current = projectTypes.indexOf(type)
    const next = projectTypes[(current + direction + projectTypes.length) % projectTypes.length]
    focusType(next)
  }

  return (
    <div className="project-selector" role="radiogroup" aria-label="Project type">
      {projectTypes.map((type, index) => (
        <button
          key={type}
          className={value === type ? 'is-active' : ''}
          type="button"
          role="radio"
          aria-checked={value === type}
          tabIndex={value === type ? 0 : -1}
          data-project-type={type}
          onClick={() => onChange(type)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); moveSelection(type, 1) }
            if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); moveSelection(type, -1) }
            if (event.key === 'Home') { event.preventDefault(); focusType(projectTypes[0]) }
            if (event.key === 'End') { event.preventDefault(); focusType(projectTypes[projectTypes.length - 1]) }
          }}
        >
          <span>{String(index + 1).padStart(2, '0')}</span>
          {type}
        </button>
      ))}
    </div>
  )
}
