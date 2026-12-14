(function (globalScope) {
  'use strict';

  const data =
    typeof module !== 'undefined' && module.exports
      ? require('./data.js')
      : globalScope.GIET_MESS_DATA;

  function getScheduleType(dayIndex, isHolidayOverride) {
    return dayIndex === 0 || Boolean(isHolidayOverride) ? 'holiday' : 'regular';
  }

  function getDayTimings(dayIndex, isHolidayOverride) {
    const type = getScheduleType(dayIndex, isHolidayOverride);
    return {
      type,
      slots: data.TIMINGS[type],
    };
  }

  function formatCountdown(totalSeconds) {
    const safe = Math.max(0, Math.floor(totalSeconds));
    const hours = Math.floor(safe / 3600);
    const minutes = Math.floor((safe % 3600) / 60);
    const seconds = safe % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  function formatHumanDuration(totalSeconds) {
    const safe = Math.max(0, Math.floor(totalSeconds));
    const hours = Math.floor(safe / 3600);
    const minutes = Math.floor((safe % 3600) / 60);
    if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h`;
    if (minutes > 0) return `${minutes}m`;
    return `${safe}s`;
  }

  /**
   * Computes live meal status and exact countdown for any Date.
   * @param {Date} now
   * @param {boolean} isHolidayOverride - applies Sunday/Holiday timings to today
   */
  function getMealStatus(now, isHolidayOverride) {
    const dayIndex = now.getDay();
    const dayName = data.DAYS[dayIndex];
    const secondsNow =
      now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    const { type: scheduleType, slots } = getDayTimings(dayIndex, isHolidayOverride);

    // 1. Check if a meal is currently being served
    for (const mealKey of data.MEAL_ORDER) {
      const slot = slots[mealKey];
      const startSec = slot.start * 60;
      const endSec = slot.end * 60;
      if (secondsNow >= startSec && secondsNow < endSec) {
        const remaining = endSec - secondsNow;
        const duration = endSec - startSec;
        const progress = Math.min(100, Math.max(0, ((secondsNow - startSec) / duration) * 100));
        return {
          mode: 'serving',
          mealKey,
          mealName: data.MEAL_LABELS[mealKey].name,
          dayIndex,
          dayName,
          scheduleType,
          slotLabel: slot.label,
          secondsLeft: remaining,
          countdown: formatCountdown(remaining),
          humanCountdown: formatHumanDuration(remaining),
          progressPercent: Number(progress.toFixed(1)),
          items: data.MENU[dayName][mealKey],
          isTomorrow: false,
        };
      }
    }

    // 2. Otherwise find the next meal today
    for (const mealKey of data.MEAL_ORDER) {
      const slot = slots[mealKey];
      const startSec = slot.start * 60;
      if (secondsNow < startSec) {
        const until = startSec - secondsNow;
        return {
          mode: 'upcoming',
          mealKey,
          mealName: data.MEAL_LABELS[mealKey].name,
          dayIndex,
          dayName,
          scheduleType,
          slotLabel: slot.label,
          secondsLeft: until,
          countdown: formatCountdown(until),
          humanCountdown: formatHumanDuration(until),
          progressPercent: 0,
          items: data.MENU[dayName][mealKey],
          isTomorrow: false,
        };
      }
    }

    // 3. After Dinner ends -> countdown to tomorrow's Breakfast
    const tomorrowIndex = (dayIndex + 1) % 7;
    const tomorrowName = data.DAYS[tomorrowIndex];
    const tomorrowSchedule = getDayTimings(tomorrowIndex, false);
    const tomorrowBreakfast = tomorrowSchedule.slots.breakfast;
    const untilMidnight = 24 * 3600 - secondsNow;
    const until = untilMidnight + tomorrowBreakfast.start * 60;

    return {
      mode: 'upcoming',
      mealKey: 'breakfast',
      mealName: `${tomorrowName} Breakfast`,
      dayIndex: tomorrowIndex,
      dayName: tomorrowName,
      scheduleType: tomorrowSchedule.type,
      slotLabel: tomorrowBreakfast.label,
      secondsLeft: until,
      countdown: formatCountdown(until),
      humanCountdown: formatHumanDuration(until),
      progressPercent: 0,
      items: data.MENU[tomorrowName].breakfast,
      isTomorrow: true,
    };
  }

  const exported = {
    getScheduleType,
    getDayTimings,
    formatCountdown,
    formatHumanDuration,
    getMealStatus,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    globalScope.GIET_MESS_TIMER = exported;
  }
})(typeof window !== 'undefined' ? window : globalThis);
