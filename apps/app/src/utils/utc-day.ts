import { type Dayjs, dayjs } from "@/lib/dayjs";

const UTC_DAY_FORMAT = "YYYY-MM-DD";
const DISPLAY_DAY_FORMAT = "dddd D MMMM";
const SHORT_DISPLAY_DAY_FORMAT = "ddd D MMM";

export function toUtcDay(moment: Dayjs): string {
  return moment.utc().format(UTC_DAY_FORMAT);
}

export function formatUtcDay(utcDay: string): string {
  return dayjs.utc(utcDay).format(DISPLAY_DAY_FORMAT);
}

export function formatShortUtcDay(utcDay: string): string {
  return dayjs.utc(utcDay).format(SHORT_DISPLAY_DAY_FORMAT);
}
