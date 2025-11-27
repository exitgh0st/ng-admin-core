import { Pipe, PipeTransform } from '@angular/core';
import { formatDate, formatDateTime, getRelativeTime } from '../core/utils';

/**
 * Pipe for formatting dates in a consistent way
 *
 * @example
 * ```html
 * {{ user.createdAt | dateFormat }}
 * {{ user.createdAt | dateFormat:'full' }}
 * {{ user.updatedAt | dateFormat:'relative' }}
 * ```
 */
@Pipe({
  name: 'dateFormat',
  standalone: true
})
export class DateFormatPipe implements PipeTransform {
  transform(
    value: Date | string | undefined,
    format: 'short' | 'medium' | 'long' | 'full' | 'relative' = 'medium',
    locale = 'en-US'
  ): string {
    if (!value) return 'N/A';

    switch (format) {
      case 'short':
        return formatDate(value, locale, {
          year: 'numeric',
          month: 'numeric',
          day: 'numeric'
        });

      case 'medium':
        return formatDate(value, locale);

      case 'long':
        return formatDateTime(value, locale);

      case 'full':
        return formatDateTime(value, locale, {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        });

      case 'relative':
        return getRelativeTime(value);

      default:
        return formatDate(value, locale);
    }
  }
}
