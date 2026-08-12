import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';

type Tone = 'neutral' | 'progress' | 'success' | 'danger';

const TONE_BY_KEYWORD: { match: RegExp; tone: Tone }[] = [
  { match: /DRAFT/, tone: 'neutral' },
  { match: /REJECT|DECLINE/, tone: 'danger' },
  { match: /ADMITTED|APPROVED|CERTIFIED|PAID/, tone: 'success' },
  { match: /SUBMITTED|REVIEW/, tone: 'progress' },
];

const TONE_CLASSES: Record<Tone, string> = {
  neutral: 'bg-gray-100 text-gray-700',
  progress: 'bg-cu-50 text-cu-700',
  success: 'bg-emerald-100 text-emerald-800',
  danger: 'bg-red-100 text-red-700',
};

/** Renders any backend workflow status (Application/ProgressReport/Claim) as a colored pill. */
@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium" [ngClass]="classes()">
      {{ label() }}
    </span>
  `,
})
export class StatusBadgeComponent {
  status = input.required<string>();

  label = computed(() => this.status().replace(/_/g, ' '));

  classes = computed(() => {
    const s = this.status();
    const tone = TONE_BY_KEYWORD.find((t) => t.match.test(s))?.tone ?? 'neutral';
    return TONE_CLASSES[tone];
  });
}