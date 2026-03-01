import { Task } from '../store/slices/taskSlice';

/**
 * Calculate the urgency score based on how close the deadline is.
 * Returns a value from 0 to 3:
 *   - 3 = overdue or due within 24 hours
 *   - 2 = due within 3 days
 *   - 1 = due within 7 days
 *   - 0.5 = due later than 7 days
 */
function getDeadlineUrgency(deadline: string): number {
    const now = new Date().getTime();
    const deadlineTime = new Date(deadline).getTime();
    const hoursRemaining = (deadlineTime - now) / (1000 * 60 * 60);

    if (hoursRemaining <= 0) return 3; // Overdue
    if (hoursRemaining <= 24) return 2.5; // Due today
    if (hoursRemaining <= 72) return 2; // Due in 3 days
    if (hoursRemaining <= 168) return 1; // Due in 7 days
    return 0.5; // More than a week away
}

/**
 * Get the numeric weight for a priority level.
 */
function getPriorityWeight(priority: string): number {
    switch (priority) {
        case 'high':
            return 3;
        case 'medium':
            return 2;
        case 'low':
            return 1;
        default:
            return 1;
    }
}

/**
 * Calculate a recency bonus (newer tasks get a slight boost).
 * Returns a value from 0 to 1 based on creation time.
 */
function getRecencyBonus(createdAt: string): number {
    const now = new Date().getTime();
    const created = new Date(createdAt).getTime();
    const hoursAgo = (now - created) / (1000 * 60 * 60);

    if (hoursAgo <= 1) return 1; // Created within the last hour
    if (hoursAgo <= 24) return 0.7; // Created today
    if (hoursAgo <= 72) return 0.4; // Created in the last 3 days
    return 0.1; // Older tasks
}

/**
 * Calculate the composite sort score for a task.
 * Higher score = higher priority in the list.
 */
export function calculateTaskScore(task: Task): number {
    const priorityScore = getPriorityWeight(task.priority) * 3;
    const deadlineScore = task.deadline ? getDeadlineUrgency(task.deadline) * 2 : 0;
    const recencyScore = getRecencyBonus(task.createdAt) * 1;

    return priorityScore + deadlineScore + recencyScore;
}

/**
 * Sort tasks using the smart algorithm.
 * Completed tasks go to the bottom, active tasks sorted by score.
 */
export function smartSortTasks(tasks: Task[]): Task[] {
    return [...tasks].sort((a, b) => {
        // Rule 1: Completed tasks always go to the bottom
        if (a.isCompleted !== b.isCompleted) {
            return a.isCompleted ? 1 : -1;
        }

        // Rule 2: Among non-completed (or both completed), sort by score
        const scoreA = calculateTaskScore(a);
        const scoreB = calculateTaskScore(b);

        // Higher score = should appear first (descending order)
        return scoreB - scoreA;
    });
}

/**
 * Sort types available in the UI
 */
export type SortType = 'smart' | 'deadline' | 'priority' | 'newest' | 'oldest';

/**
 * Sort tasks by the given sort type.
 */
export function sortTasks(tasks: Task[], sortType: SortType): Task[] {
    switch (sortType) {
        case 'smart':
            return smartSortTasks(tasks);

        case 'deadline':
            return [...tasks].sort((a, b) => {
                if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
                return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
            });

        case 'priority': {
            const priorityOrder = { high: 0, medium: 1, low: 2 };
            return [...tasks].sort((a, b) => {
                if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
                return priorityOrder[a.priority] - priorityOrder[b.priority];
            });
        }

        case 'newest':
            return [...tasks].sort((a, b) => {
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            });

        case 'oldest':
            return [...tasks].sort((a, b) => {
                return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
            });

        default:
            return tasks;
    }
}
