import dayjs, { type Dayjs } from "dayjs";
import utc from "dayjs/plugin/utc";

const UTC_DAY_FORMAT = "YYYY-MM-DD";
const DISPLAY_DAY_FORMAT = "dddd D MMMM";

dayjs.extend(utc);

export { type Dayjs, dayjs };

export function toUtcDay(moment: Dayjs): string {
  return moment.utc().format(UTC_DAY_FORMAT);
}

export function formatUtcDay(utcDay: string): string {
  return dayjs.utc(utcDay).format(DISPLAY_DAY_FORMAT);
}
