import React, { useState } from 'react';
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragOverlay,
  defaultDropAnimationSideEffects,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent
} from '@dnd-kit/core';
import { 
  arrayMove, 
  SortableContext, 
  sortableKeyboardCoordinates, 
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  MessageSquare,
  CheckSquare,
  Calendar,
  Plus,
  Users,
  ChevronDown,
  Clock,
  LayoutGrid,
  Eye,
  Edit2,
  Trash2,
  X,
  Filter as FilterIcon,
  Check,
  User,
  GripVertical
} from 'lucide-react';

export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface Task {
  id: string;
  title: string;
  tags: string[];
  priority: Priority;
  subtasks: { completed: number; total: number };
  comments: number;
  dueDate: string;
  assignees: { name: string; avatar?: string; initials: string; color: string }[];
  status: string;
}

interface Column {
  id: string;
  title: string;
  taskIds: string[];
}

const INITIAL_TASKS: Record<string, Task> = {
  'task-1': {
    id: 'task-1',
    title: 'Design system tokens update',
    tags: ['DESIGN'],
    priority: 'Medium',
    subtasks: { completed: 0, total: 3 },
    comments: 2,
    dueDate: 'Mar 12',
    assignees: [{ name: 'Sarah Chen', initials: 'SC', color: 'bg-workly-accent' }],
    status: 'backlog'
  },
  'task-2': {
    id: 'task-2',
    title: 'API rate limiting implementation',
    tags: ['BACKEND'],
    priority: 'High',
    subtasks: { completed: 2, total: 5 },
    comments: 4,
    dueDate: 'Mar 14',
    assignees: [{ name: 'Alex Rivera', initials: 'AR', color: 'bg-workly-green' }],
    status: 'backlog'
  },
  'task-3': {
    id: 'task-3',
    title: 'User onboarding flow redesign',
    tags: ['DESIGN', 'UX'],
    priority: 'Urgent',
    subtasks: { completed: 1, total: 4 },
    comments: 7,
    dueDate: 'Mar 10',
    assignees: [{ name: 'Sarah Chen', initials: 'SC', color: 'bg-workly-accent' }],
    status: 'todo'
  },
  'task-4': {
    id: 'task-4',
    title: 'Fix payment webhook failures',
    tags: ['BUG', 'BILLING'],
    priority: 'Urgent',
    subtasks: { completed: 0, total: 2 },
    comments: 5,
    dueDate: 'Mar 8',
    assignees: [{ name: 'James Wilson', initials: 'JW', color: 'bg-workly-orange' }],
    status: 'todo'
  },
  'task-5': {
    id: 'task-5',
    title: 'Implement SSO with SAML 2.0',
    tags: ['AUTH'],
    priority: 'High',
    subtasks: { completed: 3, total: 6 },
    comments: 3,
    dueDate: 'Mar 15',
    assignees: [{ name: 'Taylor Brooke', initials: 'TB', color: 'bg-blue-500' }],
    status: 'todo'
  },
  'task-6': {
    id: 'task-6',
    title: 'Dashboard analytics charts',
    tags: ['FRONTEND'],
    priority: 'Medium',
    subtasks: { completed: 2, total: 4 },
    comments: 2,
    dueDate: 'Mar 11',
    assignees: [
      { name: 'Sarah Chen', initials: 'SC', color: 'bg-workly-accent' },
      { name: 'Alex Rivera', initials: 'AR', color: 'bg-workly-green' }
    ],
    status: 'in-progress'
  },
  'task-7': {
    id: 'task-7',
    title: 'Database migration script',
    tags: ['BACKEND', 'DEVOPS'],
    priority: 'High',
    subtasks: { completed: 1, total: 3 },
    comments: 1,
    dueDate: 'Mar 9',
    assignees: [{ name: 'Maria Perez', initials: 'MP', color: 'bg-workly-red' }],
    status: 'in-progress'
  },
  'task-8': {
    id: 'task-8',
    title: 'Mobile responsive navigation',
    tags: ['FRONTEND'],
    priority: 'Medium',
    subtasks: { completed: 1, total: 2 },
    comments: 0,
    dueDate: 'Mar 10',
    assignees: [{ name: 'James Wilson', initials: 'JW', color: 'bg-workly-orange' }],
    status: 'in-progress'
  }
};

const INITIAL_COLUMNS: Column[] = [
  { id: 'backlog', title: 'Backlog', taskIds: ['task-1', 'task-2'] },
  { id: 'todo', title: 'To Do', taskIds: ['task-3', 'task-4', 'task-5'] },
  { id: 'in-progress', title: 'In Progress', taskIds: ['task-6', 'task-7', 'task-8'] }
];

const TEAM = [
  { name: 'Sarah Chen', initials: 'SC', color: 'bg-workly-accent' },
  { name: 'Alex Rivera', initials: 'AR', color: 'bg-workly-green' },
  { name: 'James Wilson', initials: 'JW', color: 'bg-workly-orange' },
  { name: 'Taylor Brooke', initials: 'TB', color: 'bg-blue-500' },
  { name: 'Maria Perez', initials: 'MP', color: 'bg-workly-red' },
];

function TaskCard({ 
  task, 
  onView, 
  onEdit, 
  onDelete 
}: { 
  task: Task, 
  onView: (id: string) => void,
  onEdit: (id: string) => void,
  onDelete: (id: string) => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: task.id, data: { type: 'Task', task } });

  const style = {
    transition,
    transform: CSS.Translate.toString(transform),
  };

  const priorityColors = {
    Low: 'text-gray-400 bg-gray-400/10',
    Medium: 'text-blue-400 bg-blue-400/10',
    High: 'text-workly-orange bg-workly-orange/10',
    Urgent: 'text-workly-red bg-workly-red/10'
  };

  if (isDragging) {
    return (
      <div 
        ref={setNodeRef}
        style={style}
        className="bg-workly-card/40 border border-workly-accent/30 p-4 rounded-xl opacity-50 h-32"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onView(task.id)}
      className="bg-workly-card/60 backdrop-blur-sm border border-gray-800/60 p-4 rounded-xl flex flex-col gap-3 hover:border-gray-700 hover:bg-workly-card/80 transition-all cursor-grab active:cursor-grabbing shadow-sm group relative"
    >
      {/* Action Buttons on Hover */}
      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <button 
          onClick={(e) => { e.stopPropagation(); onView(task.id); }}
          className="p-1.5 bg-gray-800/90 text-gray-400 hover:text-white rounded-md transition-colors border border-gray-700/50 cursor-pointer"
          title="View Details"
        >
          <Eye size={14} />
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); onEdit(task.id); }}
          className="p-1.5 bg-gray-800/90 text-gray-400 hover:text-white rounded-md transition-colors border border-gray-700/50 cursor-pointer"
          title="Edit Task"
        >
          <Edit2 size={14} />
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
          className="p-1.5 bg-gray-800/90 text-workly-red hover:text-white hover:bg-workly-red rounded-md transition-colors border border-gray-700/50 cursor-pointer"
          title="Delete Task"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div 
        className="absolute top-2 left-2 p-1 opacity-0 group-hover:opacity-100 transition-opacity text-gray-600 pointer-events-none z-20"
      >
        <GripVertical size={14} />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          {task.tags.map(tag => (
            <span key={tag} className="text-[10px] font-bold text-gray-400 bg-gray-800/80 px-2 py-0.5 rounded group-hover:bg-gray-700 transition-colors tracking-wide">
              {tag}
            </span>
          ))}
        </div>
        <h3 className="font-semibold text-sm leading-snug group-hover:text-white transition-colors">{task.title}</h3>
      </div>
      
      {/* Progress Bar for In Progress Tasks */}
      {task.status === 'in-progress' && (
        <div className="w-full bg-gray-800 rounded-full h-1 mt-1">
          <div 
            className="bg-workly-accent h-1 rounded-full transition-all duration-500" 
            style={{ width: `${(task.subtasks.completed / task.subtasks.total) * 100}%` }}
          />
        </div>
      )}

      <div className="flex items-center justify-between mt-2">
        <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider ${priorityColors[task.priority]}`}>
          {task.priority}
        </span>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <div className={`flex items-center gap-1 ${task.subtasks.completed > 0 ? 'text-workly-green' : ''}`}>
            <CheckSquare size={12} /> {task.subtasks.completed}/{task.subtasks.total}
          </div>
          {task.comments > 0 && (
            <div className="flex items-center gap-1"><MessageSquare size={12} /> {task.comments}</div>
          )}
          <div className="flex items-center gap-1"><Calendar size={12} /> {task.dueDate}</div>
          
          <div className="flex -space-x-1.5 ml-1">
            {task.assignees.map((assignee, idx) => (
              <div 
                key={idx}
                title={assignee.name}
                className={`w-6 h-6 rounded-full ${assignee.color} ${idx > 0 ? 'border border-workly-card' : ''} flex items-center justify-center text-[9px] font-bold text-white shadow-sm ring-1 ring-black/10`}
              >
                {assignee.initials}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function BoardColumn({ 
  column, 
  tasks,
  onViewTask,
  onEditTask,
  onDeleteTask,
  groupBy
}: { 
  column: Column, 
  tasks: Task[],
  onViewTask: (id: string) => void,
  onEditTask: (id: string) => void,
  onDeleteTask: (id: string) => void,
  groupBy: 'status' | 'priority' | 'assignee'
}) {
  const { setNodeRef } = useSortable({
    id: column.id,
    data: {
      type: 'Column',
      column
    }
  });

  return (
    <div className="w-[320px] flex-shrink-0 flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between text-sm font-bold mb-4 px-1">
        <div className="flex items-center gap-2">
          {groupBy === 'status' && (
            <>
              {column.id === 'backlog' && <span className="w-3 h-3 border-2 border-gray-500 rounded-sm"></span>}
              {column.id === 'todo' && <span className="w-3 h-3 border-2 border-gray-500 rounded-full"></span>}
              {column.id === 'in-progress' && (
                <div className="w-3 h-3 rounded-full border-2 border-workly-accent relative overflow-hidden">
                  <div className="absolute inset-0 bg-workly-accent w-1/2"></div>
                </div>
              )}
            </>
          )}
          {groupBy === 'priority' && (
            <div className={`w-2.5 h-2.5 rounded-full ${
              column.id === 'Urgent' ? 'bg-workly-red' : 
              column.id === 'High' ? 'bg-workly-orange' : 
              column.id === 'Medium' ? 'bg-blue-400' : 'bg-gray-400'
            }`}></div>
          )}
          {groupBy === 'assignee' && (
            <div className="w-5 h-5 rounded-full bg-gray-800 flex items-center justify-center text-[8px] border border-gray-700 text-gray-400 uppercase">
              {column.title.substring(0, 2)}
            </div>
          )}
          <span className="capitalize">{column.title}</span>
          <span className="text-gray-500 font-normal bg-gray-800/80 px-2 py-0.5 rounded-full text-xs">{tasks.length}</span>
        </div>
        <button className="text-gray-500 hover:text-white transition-colors hover:bg-gray-800/50 p-1 rounded cursor-pointer"><Plus size={16} /></button>
      </div>

      <div 
        ref={setNodeRef}
        className="flex-1 overflow-y-auto pr-2 custom-scrollbar flex flex-col gap-4 min-h-[150px]"
      >
        <SortableContext items={column.taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map(task => (
            <TaskCard 
              key={task.id} 
              task={task} 
              onView={onViewTask}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
            />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}

export default function SprintBoard() {
  const [tasks, setTasks] = useState<Record<string, Task>>(INITIAL_TASKS);
  const [columns, setColumns] = useState<Column[]>(INITIAL_COLUMNS);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  // Filter and Grouping State
  const [filterPriority, setFilterPriority] = useState<Priority | 'All'>('All');
  const [filterTag, setFilterTag] = useState<string | 'All'>('All');
  const [groupBy, setGroupBy] = useState<'status' | 'priority' | 'assignee'>('status');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [showGroupMenu, setShowGroupMenu] = useState(false);

  // Modal State
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editPriority, setEditPriority] = useState<Priority>('Medium');
  const [editTags, setEditTags] = useState<string[]>([]);
  const [editAssigneeInitials, setEditAssigneeInitials] = useState<string[]>([]);
  const [editStatus, setEditStatus] = useState<string>('');

  // Create Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('Medium');
  const [newTags, setNewTags] = useState<string[]>([]);
  const [newAssigneeInitials, setNewAssigneeInitials] = useState<string[]>([]);
  const [newStatus, setNewStatus] = useState('todo');

  // Derived Values
  const allTags = Array.from(new Set(Object.values(tasks).flatMap(t => t.tags)));
  
  const filteredTaskIds = Object.keys(tasks).filter(id => {
    const task = tasks[id];
    const matchesPriority = filterPriority === 'All' || task.priority === filterPriority;
    const matchesTag = filterTag === 'All' || task.tags.includes(filterTag);
    return matchesPriority && matchesTag;
  });

  // Dynamic Columns based on Grouping
  const displayColumns: Column[] = React.useMemo(() => {
    if (groupBy === 'status') return columns;

    if (groupBy === 'priority') {
      const pColors = { Urgent: 'Urgent', High: 'High', Medium: 'Medium', Low: 'Low' };
      return Object.keys(pColors).map(p => ({
        id: p,
        title: p,
        taskIds: filteredTaskIds.filter(id => tasks[id].priority === p)
      }));
    }

    if (groupBy === 'assignee') {
      const assignees = Array.from(new Set(Object.values(tasks).flatMap(t => t.assignees.map(a => a.initials))));
      return assignees.map(initials => ({
        id: initials,
        title: initials,
        taskIds: filteredTaskIds.filter(id => tasks[id].assignees.some(a => a.initials === initials))
      }));
    }

    return columns;
  }, [groupBy, columns, tasks, filteredTaskIds]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Handlers
  const handleViewTask = (id: string) => {
    setSelectedTask(tasks[id]);
    setIsEditMode(false);
    setIsModalOpen(true);
  };

  const handleEditTask = (id: string) => {
    const task = tasks[id];
    setSelectedTask(task);
    setEditTitle(task.title);
    setEditPriority(task.priority);
    setEditTags(task.tags);
    setEditAssigneeInitials(task.assignees.map(a => a.initials));
    setEditStatus(task.status);
    setIsEditMode(true);
    setIsModalOpen(true);
  };

  const handleDeleteTask = (id: string) => {
    // Remove from tasks record
    const newTasks = { ...tasks };
    delete newTasks[id];
    setTasks(newTasks);

    // Remove from column taskIds
    setColumns(prev => prev.map(col => ({
      ...col,
      taskIds: col.taskIds.filter(taskId => taskId !== id)
    })));
  };

  const handleUpdateTask = () => {
    if (!selectedTask || !editTitle.trim()) return;

    const oldStatus = selectedTask.status;
    const newStatus = editStatus;

    setTasks(prev => ({
      ...prev,
      [selectedTask.id]: {
        ...prev[selectedTask.id],
        title: editTitle,
        priority: editPriority,
        tags: editTags,
        assignees: TEAM.filter(member => editAssigneeInitials.includes(member.initials)),
        status: newStatus
      }
    }));

    // If status changed, move task between columns
    if (oldStatus !== newStatus) {
      setColumns(prev => prev.map(col => {
        if (col.id === oldStatus) {
          return { ...col, taskIds: col.taskIds.filter(id => id !== selectedTask.id) };
        }
        if (col.id === newStatus) {
          return { ...col, taskIds: [...col.taskIds, selectedTask.id] };
        }
        return col;
      }));
    }

    setIsModalOpen(false);
    setSelectedTask(null);
  };

  const handleCreateTask = () => {
    if (!newTitle.trim()) return;

    const newId = `task-${Date.now()}`;
    const newTask: Task = {
      id: newId,
      title: newTitle,
      tags: newTags,
      priority: newPriority,
      subtasks: { completed: 0, total: 3 }, // Default
      comments: 0,
      dueDate: 'Mar 20', // Default for now
      assignees: TEAM.filter(member => newAssigneeInitials.includes(member.initials)),
      status: newStatus
    };

    setTasks(prev => ({ ...prev, [newId]: newTask }));
    setColumns(prev => prev.map(col => {
      if (col.id === newStatus) {
        return { ...col, taskIds: [...col.taskIds, newId] };
      }
      return col;
    }));

    setIsCreateModalOpen(false);
    setNewTitle('');
    setNewTags([]);
    setNewAssigneeInitials([]);
    setNewPriority('Medium');
  };

  const findColumn = (id: string) => {
    return columns.find(col => col.id === id || col.taskIds.includes(id));
  };

  const onDragStart = (event: DragStartEvent) => {
    if (event.active.data.current?.type === 'Task') {
      setActiveTask(event.active.data.current.task);
    }
  };

  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeColumn = findColumn(activeId);
    const overColumn = findColumn(overId);

    if (!activeColumn || !overColumn || activeColumn === overColumn) return;

    setColumns(prev => {
      const activeTaskIndex = activeColumn.taskIds.indexOf(activeId);
      const overTaskIndex = overColumn.taskIds.includes(overId) 
        ? overColumn.taskIds.indexOf(overId) 
        : overColumn.taskIds.length;

      const newColumns = prev.map(col => {
        if (col.id === activeColumn.id) {
          return {
            ...col,
            taskIds: col.taskIds.filter(id => id !== activeId)
          };
        }
        if (col.id === overColumn.id) {
          const newTaskIds = [...col.taskIds];
          newTaskIds.splice(overTaskIndex, 0, activeId);
          return {
            ...col,
            taskIds: newTaskIds
          };
        }
        return col;
      });

      return newColumns;
    });

    // Update task properties based on grouping
    setTasks(prev => {
      const task = prev[activeId];
      const updates: Partial<Task> = {};

      if (groupBy === 'status') {
        updates.status = overColumn.id;
      } else if (groupBy === 'priority') {
        updates.priority = overColumn.id as Priority;
      } else if (groupBy === 'assignee') {
        // Find if assignee exists in initials
        const targetAssignee = Object.values(INITIAL_TASKS)
          .flatMap(t => t.assignees)
          .find(a => a.initials === overColumn.id);
        
        if (targetAssignee && !task.assignees.some(a => a.initials === overColumn.id)) {
          updates.assignees = [targetAssignee]; // Simplification: move to single assignee the column represents
        }
      }

      return {
        ...prev,
        [activeId]: { ...task, ...updates }
      };
    });
  };

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeColumn = findColumn(activeId);
    const overColumn = findColumn(overId);

    if (!activeColumn || !overColumn || activeColumn !== overColumn) {
      setActiveTask(null);
      return;
    }

    const activeIndex = activeColumn.taskIds.indexOf(activeId);
    const overIndex = activeColumn.taskIds.indexOf(overId);

    if (activeIndex !== overIndex) {
      setColumns(prev => prev.map(col => {
        if (col.id === activeColumn.id) {
          return {
            ...col,
            taskIds: arrayMove(col.taskIds, activeIndex, overIndex)
          };
        }
        return col;
      }));
    }

    setActiveTask(null);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
    >
      <div className="flex flex-col h-full animate-fade-in-up">
        {/* Board Header */}
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-white mb-2">Sprint Board</h1>
            <p className="text-gray-500 text-sm">
              Week of March 3 — {filteredTaskIds.length} tasks across {new Set(Object.values(tasks).flatMap(t => t.assignees.map(a => a.name))).size} members
            </p>
          </div>
          <div className="flex items-center gap-4 relative">
            {/* Filter Dropdown */}
            <div className="relative">
              <button
                onClick={() => { setShowFilterMenu(!showFilterMenu); setShowGroupMenu(false); }}
                className={`flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-lg border transition-all cursor-pointer ${
                  filterPriority !== 'All' || filterTag !== 'All'
                    ? 'bg-workly-accent/20 border-workly-accent text-white'
                    : 'bg-workly-card/50 border-gray-800/50 text-gray-400 hover:text-white'
                }`}
              >
                <FilterIcon size={16} className={filterPriority !== 'All' || filterTag !== 'All' ? 'text-workly-accent' : ''} /> Filter
                {(filterPriority !== 'All' || filterTag !== 'All') && (
                  <span className="w-2 h-2 bg-workly-accent rounded-full animate-pulse ml-1"></span>
                )}
              </button>

              {showFilterMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-workly-card border border-gray-700 rounded-xl shadow-2xl z-[60] p-2 animate-scale-in">
                  <div className="px-3 py-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest border-b border-gray-800 mb-2">Priority</div>
                  {['All', 'Urgent', 'High', 'Medium', 'Low'].map(p => (
                    <button
                      key={p}
                      onClick={() => { setFilterPriority(p as any); setShowFilterMenu(false); }}
                      className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded-lg transition-colors cursor-pointer"
                    >
                      {p}
                      {filterPriority === p && <Check size={14} className="text-workly-accent" />}
                    </button>
                  ))}
                  <div className="px-3 py-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest border-t border-gray-800 mt-2 mb-2">Tags</div>
                  {['All', ...allTags].map(tag => (
                    <button
                      key={tag}
                      onClick={() => { setFilterTag(tag); setShowFilterMenu(false); }}
                      className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded-lg transition-colors capitalize cursor-pointer"
                    >
                      {tag}
                      {filterTag === tag && <Check size={14} className="text-workly-accent" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Group By Dropdown */}
            <div className="relative">
              <button
                onClick={() => { setShowGroupMenu(!showGroupMenu); setShowFilterMenu(false); }}
                className={`flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-lg border transition-all cursor-pointer ${
                  groupBy !== 'status'
                    ? 'bg-workly-accent/20 border-workly-accent text-white'
                    : 'bg-workly-card/50 border-gray-800/50 text-gray-400 hover:text-white'
                }`}
              >
                <Users size={16} className={groupBy !== 'status' ? 'text-workly-accent' : ''} /> Group: <span className="capitalize">{groupBy}</span>
                <ChevronDown size={14} className={`transition-transform ${showGroupMenu ? 'rotate-180' : ''}`} />
              </button>

              {showGroupMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-workly-card border border-gray-700 rounded-xl shadow-2xl z-[60] p-2 animate-scale-in">
                  {[
                    { id: 'status', icon: LayoutGrid, label: 'Default (Status)' },
                    { id: 'priority', icon: Clock, label: 'Priority' },
                    { id: 'assignee', icon: User, label: 'Assignee' }
                  ].map(option => (
                    <button
                      key={option.id}
                      onClick={() => { setGroupBy(option.id as any); setShowGroupMenu(false); }}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded-lg transition-colors cursor-pointer"
                    >
                      <option.icon size={14} className={groupBy === option.id ? 'text-workly-accent' : 'text-gray-500'} />
                      <span className="flex-1 text-left">{option.label}</span>
                      {groupBy === option.id && <Check size={14} className="text-workly-accent" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-workly-accent hover:bg-workly-accent/90 text-white text-sm font-medium py-2 px-4 rounded-lg transition-all shadow-lg shadow-workly-accent/20 flex items-center gap-2 group cursor-pointer"
            >
              <Plus size={18} className="group-hover:rotate-90 transition-transform" /> New Task
            </button>
          </div>
        </div>

        {/* Board Columns */}
        <div className="flex gap-6 overflow-x-auto pb-4 custom-scrollbar flex-1 items-start">
          {displayColumns.map(column => (
            <BoardColumn
              key={column.id}
              column={column}
              tasks={column.taskIds.map(id => tasks[id])}
              onViewTask={handleViewTask}
              onEditTask={handleEditTask}
              onDeleteTask={handleDeleteTask}
              groupBy={groupBy}
            />
          ))}
        </div>
      </div>

      {/* Task Details / Edit Modal */}
      {isModalOpen && selectedTask && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in px-4">
          <div className="bg-workly-card border border-gray-700 shadow-2xl rounded-2xl w-full max-w-xl overflow-hidden transform animate-scale-in">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between bg-workly-surface/50">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${
                  selectedTask.priority === 'Urgent' ? 'bg-workly-red' :
                  selectedTask.priority === 'High' ? 'bg-workly-orange' :
                  selectedTask.priority === 'Medium' ? 'bg-blue-400' : 'bg-gray-400'
                }`}></div>
                <h3 className="text-lg font-display font-semibold text-white">
                  {isEditMode ? 'Edit Task' : 'Task Details'}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {!isEditMode && (
                  <button
                    onClick={() => handleEditTask(selectedTask.id)}
                    className="text-gray-400 hover:text-white px-3 py-1 text-sm font-medium rounded hover:bg-gray-800 transition-colors cursor-pointer"
                  >
                    Edit
                  </button>
                )}
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-800 transition-colors ml-2 cursor-pointer">
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
              {isEditMode ? (
                <div className="space-y-8">
                  {/* Task Title */}
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Task Title</label>
                    <textarea
                      autoFocus
                      className="w-full bg-workly-bg/50 border border-gray-800 rounded-xl px-4 py-4 text-lg text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-workly-accent/30 focus:border-workly-accent/50 transition-all resize-none min-h-[100px] leading-relaxed"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-8">
                    {/* Priority Selection */}
                    <div className="space-y-4">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Priority</label>
                      <div className="grid grid-cols-2 gap-2">
                        {['Low', 'Medium', 'High', 'Urgent'].map((p) => (
                          <button
                            key={p}
                            onClick={() => setEditPriority(p as Priority)}
                            className={`flex flex-col items-center justify-center py-3 px-2 rounded-xl border transition-all cursor-pointer ${
                              editPriority === p
                                ? 'bg-workly-accent/10 border-workly-accent text-white shadow-[0_0_15px_-5px_rgba(110,86,207,0.4)]'
                                : 'bg-workly-bg/30 border-gray-800 text-gray-500 hover:border-gray-700 hover:bg-workly-card/40'
                            }`}
                          >
                            <div className={`w-2 h-2 rounded-full mb-2 ${
                              p === 'Urgent' ? 'bg-workly-red' :
                              p === 'High' ? 'bg-workly-orange' :
                              p === 'Medium' ? 'bg-blue-400' : 'bg-gray-400'
                            }`} />
                            <span className="text-xs font-semibold">{p}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Status Selection */}
                    <div className="space-y-4">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Status</label>
                      <div className="grid grid-cols-1 gap-2">
                        {['backlog', 'todo', 'in-progress'].map((statusId) => (
                          <button
                            key={statusId}
                            onClick={() => setEditStatus(statusId)}
                            className={`flex items-center gap-3 py-3 px-4 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                              editStatus === statusId
                                ? 'bg-workly-accent/10 border-workly-accent text-white'
                                : 'bg-workly-bg/30 border-gray-800 text-gray-500 hover:border-gray-700 hover:bg-workly-card/40'
                            }`}
                          >
                            <div className={`p-1 rounded bg-gray-800 ${editStatus === statusId ? 'text-workly-accent' : ''}`}>
                              <LayoutGrid size={14} />
                            </div>
                            <span className="capitalize">{statusId.replace('-', ' ')}</span>
                            {editStatus === statusId && <Check size={14} className="ml-auto text-workly-accent" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Assignees Picker */}
                  <div className="space-y-4">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Assign To</label>
                    <div className="flex flex-wrap gap-3">
                      {TEAM.map((member) => (
                        <button
                          key={member.initials}
                          onClick={() => {
                            setEditAssigneeInitials(prev =>
                              prev.includes(member.initials)
                                ? prev.filter(i => i !== member.initials)
                                : [...prev, member.initials]
                            );
                          }}
                          className={`flex items-center gap-2 p-1 pr-3 rounded-full border transition-all transition-transform hover:scale-105 active:scale-95 cursor-pointer ${
                            editAssigneeInitials.includes(member.initials)
                              ? 'bg-white/10 border-workly-accent'
                              : 'bg-workly-bg/30 border-gray-800 opacity-60'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-full ${member.color} flex items-center justify-center text-[10px] font-bold text-white border-2 border-transparent`}>
                            {member.initials}
                          </div>
                          <span className={`text-xs font-medium ${editAssigneeInitials.includes(member.initials) ? 'text-white' : 'text-gray-400'}`}>
                            {member.name.split(' ')[0]}
                          </span>
                          {editAssigneeInitials.includes(member.initials) && <Check size={12} className="text-workly-accent" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tags Section */}
                  <div className="space-y-4">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Categories (Tags)</label>
                    <div className="flex flex-wrap gap-2">
                      {['DESIGN', 'BACKEND', 'FRONTEND', 'BUG', 'BILLING', 'UX', 'AUTH', 'DEVOPS'].map((tag) => (
                        <button
                          key={tag}
                          onClick={() => {
                            setEditTags(prev =>
                              prev.includes(tag)
                                ? prev.filter(t => t !== tag)
                                : [...prev, tag]
                            );
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                            editTags.includes(tag)
                              ? 'bg-gray-700 border-workly-accent text-white'
                              : 'bg-transparent border-gray-800 text-gray-500 hover:border-gray-700'
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-workly-bg/30 p-4 rounded-xl border border-gray-800/50 flex items-center gap-3">
                    <Clock size={16} className="text-gray-500" />
                    <div className="text-sm text-gray-400">
                      Due <span className="text-gray-200 font-medium">{selectedTask.dueDate}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {selectedTask.tags.map(tag => (
                        <span key={tag} className="text-[10px] font-bold text-gray-400 bg-gray-800 px-2 py-0.5 rounded tracking-wide uppercase">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <h2 className="text-2xl font-display font-bold text-white leading-tight mb-2">{selectedTask.title}</h2>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={14} /> {selectedTask.dueDate}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckSquare size={14} /> {selectedTask.subtasks.completed}/{selectedTask.subtasks.total} Subtasks
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-y border-gray-800 py-6">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">Priority</label>
                      <span className={`px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wide ${
                        selectedTask.priority === 'Urgent' ? 'text-workly-red bg-workly-red/10' :
                        selectedTask.priority === 'High' ? 'text-workly-orange bg-workly-orange/10' :
                        selectedTask.priority === 'Medium' ? 'text-blue-400 bg-blue-400/10' : 'text-gray-400 bg-gray-400/10'
                      }`}>
                        {selectedTask.priority}
                      </span>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">Assignees</label>
                      <div className="flex -space-x-2">
                        {selectedTask.assignees.map((assignee, idx) => (
                          <div
                            key={idx}
                            title={assignee.name}
                            className={`w-8 h-8 rounded-full ${assignee.color} border-2 border-workly-card flex items-center justify-center text-[10px] font-bold text-white shadow-lg`}
                          >
                            {assignee.initials}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="bg-workly-bg/30 p-4 rounded-xl border border-gray-800/50">
                    <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                      <span>Progress</span>
                      <span>{Math.round((selectedTask.subtasks.completed / selectedTask.subtasks.total) * 100)}%</span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-1.5">
                      <div
                        className="bg-workly-accent h-1.5 rounded-full transition-all duration-700"
                        style={{ width: `${(selectedTask.subtasks.completed / selectedTask.subtasks.total) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-800 bg-workly-surface/30 flex justify-between items-center">
              {isEditMode ? (
                <>
                  <button
                    onClick={() => setIsEditMode(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUpdateTask}
                    className="px-6 py-2 text-sm font-medium bg-workly-accent hover:bg-workly-accent/90 text-white rounded-lg shadow-lg shadow-workly-accent/20 transition-all font-display cursor-pointer"
                  >
                    Update Task
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      handleDeleteTask(selectedTask.id);
                      setIsModalOpen(false);
                    }}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-workly-red hover:text-white hover:bg-workly-red hover:bg-opacity-20 rounded-lg transition-colors border border-transparent hover:border-workly-red/30 cursor-pointer"
                  >
                    <Trash2 size={16} /> Delete
                  </button>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="px-6 py-2 text-sm font-medium bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-all border border-gray-700 cursor-pointer"
                  >
                    Close
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* New Task Creation Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in px-4">
          <div className="bg-workly-card border border-gray-700 shadow-2xl rounded-2xl w-full max-w-xl overflow-hidden transform animate-scale-in">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between bg-workly-surface/50">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-workly-accent/20 flex items-center justify-center text-workly-accent">
                  <Plus size={20} />
                </div>
                <h3 className="text-xl font-display font-bold text-white tracking-tight">Create New Task</h3>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-800 transition-colors cursor-pointer"
                title="Cancel"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-8 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
              {/* Task Title */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">What needs to be done?</label>
                <textarea
                  autoFocus
                  placeholder="E.g. Design the user onboarding flow..."
                  className="w-full bg-workly-bg/50 border border-gray-800 rounded-xl px-4 py-4 text-lg text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-workly-accent/30 focus:border-workly-accent/50 transition-all resize-none min-h-[100px] leading-relaxed"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-8">
                {/* Priority Selection */}
                <div className="space-y-4">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Priority</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Low', 'Medium', 'High', 'Urgent'].map((p) => (
                      <button
                        key={p}
                        onClick={() => setNewPriority(p as Priority)}
                        className={`flex flex-col items-center justify-center py-3 px-2 rounded-xl border transition-all cursor-pointer ${
                          newPriority === p
                            ? 'bg-workly-accent/10 border-workly-accent text-white shadow-[0_0_15px_-5px_rgba(110,86,207,0.4)]'
                            : 'bg-workly-bg/30 border-gray-800 text-gray-500 hover:border-gray-700 hover:bg-workly-card/40'
                        }`}
                      >
                        <div className={`w-2 h-2 rounded-full mb-2 ${
                          p === 'Urgent' ? 'bg-workly-red' :
                          p === 'High' ? 'bg-workly-orange' :
                          p === 'Medium' ? 'bg-blue-400' : 'bg-gray-400'
                        }`} />
                        <span className="text-xs font-semibold">{p}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Status Selection */}
                <div className="space-y-4">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Initial Status</label>
                  <div className="grid grid-cols-1 gap-2">
                    {['backlog', 'todo', 'in-progress'].map((statusId) => (
                      <button
                        key={statusId}
                        onClick={() => setNewStatus(statusId)}
                        className={`flex items-center gap-3 py-3 px-4 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                          newStatus === statusId
                            ? 'bg-workly-accent/10 border-workly-accent text-white'
                            : 'bg-workly-bg/30 border-gray-800 text-gray-500 hover:border-gray-700 hover:bg-workly-card/40'
                        }`}
                      >
                        <div className={`p-1 rounded bg-gray-800 ${newStatus === statusId ? 'text-workly-accent' : ''}`}>
                          <LayoutGrid size={14} />
                        </div>
                        <span className="capitalize">{statusId.replace('-', ' ')}</span>
                        {newStatus === statusId && <Check size={14} className="ml-auto text-workly-accent" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Assignees Picker */}
              <div className="space-y-4">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Assign To</label>
                <div className="flex flex-wrap gap-3">
                  {TEAM.map((member) => (
                    <button
                      key={member.initials}
                      onClick={() => {
                        setNewAssigneeInitials(prev =>
                          prev.includes(member.initials)
                            ? prev.filter(i => i !== member.initials)
                            : [...prev, member.initials]
                        );
                      }}
                      className={`flex items-center gap-2 p-1 pr-3 rounded-full border transition-all transition-transform hover:scale-105 active:scale-95 cursor-pointer ${
                        newAssigneeInitials.includes(member.initials)
                          ? 'bg-white/10 border-workly-accent'
                          : 'bg-workly-bg/30 border-gray-800 opacity-60'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full ${member.color} flex items-center justify-center text-[10px] font-bold text-white border-2 border-transparent`}>
                        {member.initials}
                      </div>
                      <span className={`text-xs font-medium ${newAssigneeInitials.includes(member.initials) ? 'text-white' : 'text-gray-400'}`}>
                        {member.name.split(' ')[0]}
                      </span>
                      {newAssigneeInitials.includes(member.initials) && <Check size={12} className="text-workly-accent" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tags Section */}
              <div className="space-y-4">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Categories (Tags)</label>
                <div className="flex flex-wrap gap-2">
                  {['DESIGN', 'BACKEND', 'FRONTEND', 'BUG', 'BILLING', 'UX', 'AUTH', 'DEVOPS'].map((tag) => (
                    <button
                      key={tag}
                      onClick={() => {
                        setNewTags(prev =>
                          prev.includes(tag)
                            ? prev.filter(t => t !== tag)
                            : [...prev, tag]
                        );
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                        newTags.includes(tag)
                          ? 'bg-gray-700 border-workly-accent text-white'
                          : 'bg-transparent border-gray-800 text-gray-500 hover:border-gray-700'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-5 border-t border-gray-800 bg-workly-surface/30 flex justify-end gap-4 items-center">
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="px-6 py-2.5 text-sm font-semibold text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                Discard
              </button>
              <button
                disabled={!newTitle.trim()}
                onClick={handleCreateTask}
                className="px-8 py-2.5 bg-workly-accent hover:bg-workly-accent/90 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl shadow-xl shadow-workly-accent/20 transition-all font-display font-bold flex items-center gap-2 cursor-pointer"
              >
                Create Task <Plus size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      <DragOverlay dropAnimation={{
        sideEffects: defaultDropAnimationSideEffects({
          styles: {
            active: {
              opacity: '0.5',
            },
          },
        }),
      }}>
        {activeTask ? (
          <div className="rotate-3 scale-105 pointer-events-none opacity-90 shadow-2xl">
            <TaskCard 
              task={activeTask} 
              onView={() => {}} 
              onEdit={() => {}} 
              onDelete={() => {}} 
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
