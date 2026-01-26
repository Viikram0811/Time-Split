/**
 * Auto-rescheduling logic for missed tasks
 */

export const redistributeTasks = (missedTasks, remainingDays, dailyStudyHours) => {
  if (missedTasks.length === 0 || remainingDays.length === 0) {
    return [];
  }

  // Calculate total available time
  const totalAvailableMinutes = remainingDays.length * dailyStudyHours * 60;
  
  // Calculate total task duration
  const totalTaskMinutes = missedTasks.reduce((sum, task) => sum + (task.duration || 60), 0);

  // If we have enough time, redistribute evenly
  if (totalAvailableMinutes >= totalTaskMinutes) {
    const tasksPerDay = Math.ceil(missedTasks.length / remainingDays.length);
    const redistributed = [];

    let taskIndex = 0;
    for (let i = 0; i < remainingDays.length && taskIndex < missedTasks.length; i++) {
      const day = remainingDays[i];
      const dayTasks = [];

      // Distribute tasks for this day
      for (let j = 0; j < tasksPerDay && taskIndex < missedTasks.length; j++) {
        const task = missedTasks[taskIndex];
        dayTasks.push({
          ...task,
          scheduledDate: day,
          isRescheduled: true,
          originalDate: task.scheduledDate,
        });
        taskIndex++;
      }

      // Distribute time slots within the day
      const timeSlots = distributeTimeSlots(dayTasks, dailyStudyHours);
      redistributed.push(...timeSlots);
    }

    return redistributed;
  } else {
    // Not enough time - prioritize high priority tasks
    const sortedTasks = [...missedTasks].sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });

    return redistributeTasks(sortedTasks, remainingDays, dailyStudyHours);
  }
};

const distributeTimeSlots = (tasks, dailyStudyHours) => {
  const startHour = 9; // 9 AM
  const endHour = startHour + dailyStudyHours;
  const slotDuration = 60; // 60 minutes per slot

  return tasks.map((task, index) => {
    const slotStart = startHour + (index * (slotDuration / 60));
    const hours = Math.floor(slotStart);
    const minutes = Math.floor((slotStart - hours) * 60);
    
    return {
      ...task,
      scheduledTime: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
    };
  });
};

export const calculateOptimalSchedule = (subjects, startDate, endDate, dailyStudyHours) => {
  const tasks = [];
  const days = getDaysBetween(startDate, endDate);
  
  // Calculate total study time available
  const totalMinutes = days.length * dailyStudyHours * 60;
  
  // Distribute subjects across days
  let subjectIndex = 0;
  let currentDayIndex = 0;

  subjects.forEach((subject) => {
    subject.topics.forEach((topic) => {
      if (currentDayIndex >= days.length) {
        currentDayIndex = 0; // Cycle back
      }

      const task = {
        subject: subject.name,
        topic,
        priority: subject.priority || 'medium',
        scheduledDate: days[currentDayIndex],
        duration: 60, // Default 60 minutes
      };

      tasks.push(task);
      currentDayIndex++;
    });
  });

  // Distribute time slots
  return tasks.map((task, index) => {
    const dayIndex = days.indexOf(task.scheduledDate);
    const tasksOnDay = tasks.filter(t => 
      t.scheduledDate.getTime() === task.scheduledDate.getTime()
    );
    const taskIndexOnDay = tasksOnDay.indexOf(task);
    
    const startHour = 9;
    const slotStart = startHour + (taskIndexOnDay * 1); // 1 hour slots
    const hours = Math.floor(slotStart);
    
    return {
      ...task,
      scheduledTime: `${String(hours).padStart(2, '0')}:00`,
    };
  });
};

const getDaysBetween = (startDate, endDate) => {
  const days = [];
  const current = new Date(startDate);
  const end = new Date(endDate);

  while (current <= end) {
    // Skip weekends (optional - you can remove this)
    const dayOfWeek = current.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      days.push(new Date(current));
    }
    current.setDate(current.getDate() + 1);
  }

  return days;
};
