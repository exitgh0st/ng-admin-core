import { Pipe, PipeTransform } from '@angular/core';
import { getInitials } from '../core/utils';

/**
 * Pipe for extracting initials from a name
 *
 * @example
 * ```html
 * {{ user.displayName | initials }}
 * {{ user.fullName | initials:3 }}
 * ```
 */
@Pipe({
  name: 'initials',
  standalone: true
})
export class InitialsPipe implements PipeTransform {
  transform(value: string, maxInitials = 2): string {
    return getInitials(value, maxInitials);
  }
}
