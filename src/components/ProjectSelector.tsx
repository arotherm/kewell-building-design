import type { ProjectType } from '../config/business'
import { projectTypes } from '../config/business'

type ProjectSelectorProps = {
  value: ProjectType
  onChange: (value: ProjectType) => void
}

export function ProjectSelector({ value, onChange }: ProjectSelectorProps) {
  return (
    <div className="project-selector" role="radiogroup" aria-label="Project type">
      {projectTypes.map((type, index) => (
        <button
          key={type}
          className={value === type ? 'is-active' : ''}
          type="button"
          role="radio"
          aria-checked={value === type}
          onClick={() => onChange(type)}
        >
          <span>{String(index + 1).padStart(2, '0')}</span>
          {type}
        </button>
      ))}
    </div>
  )
}
