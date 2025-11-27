import { Pipe, PipeTransform } from '@angular/core';
import { truncate } from '../core/utils';

/**
 * Pipe for truncating strings to a maximum length
 *
 * @example
 * ```html
 * {{ longText | truncate }}
 * {{ longText | truncate:100 }}
 * {{ longText | truncate:50:'…' }}
 * ```
 */
@Pipe({
  name: 'truncate',
  standalone: true
})
export class TruncatePipe implements PipeTransform {
  transform(value: string, maxLength = 50, suffix = '...'): string {
    return truncate(value, maxLength, suffix);
  }
}
