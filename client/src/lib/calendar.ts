import { dateFnsLocalizer } from "react-big-calendar";
import { format as dateFnsFormat, parse, startOfWeek, getDay } from "date-fns";
import { enUS } from "date-fns/locale/en-US";

const format = (date: Date, formatStr: string, options?: any) => {
  // Replace uppercase A with lowercase a to avoid date-fns error
  const safeFormat = formatStr.replace(/([^'])A/g, '$1a');
  return dateFnsFormat(date, safeFormat, options);
};

export const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales: { "en-US": enUS },
});
