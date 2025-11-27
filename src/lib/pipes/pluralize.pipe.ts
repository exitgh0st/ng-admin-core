import { Pipe, PipeTransform } from '@angular/core';
import { pluralize } from '../core/utils';

/**
 * Pipe for pluralizing words based on count
 *
 * @example
 * ```html
 * {{ users.length | pluralize:'user' }}
 * {{ items.length | pluralize:'item':'items' }}
 * {{ count | pluralize:'child':'children' }}
 * ```
 */
@Pipe({
  name: 'pluralize',
  standalone: true
})
export class PluralizePipe implements PipeTransform {
  transform(count: number, singular: string, plural?: string): string {
    return pluralize(count, singular, plural);
  }
}
