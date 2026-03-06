import React, { useState, useRef } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Plus, Trash2, X } from 'lucide-react';

export default function CalendarView() {
  const calendarRef = useRef<FullCalendar>(null);
  const [currentDateTitle, setCurrentDateTitle] = useState('');
  const [currentView, setCurrentView] = useState('timeGridWeek');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  
  const [modalTitle, setModalTitle] = useState('');
  const [createType, setCreateType] = useState('task');
  const [editTitle, setEditTitle] = useState('');
  const [editType, setEditType] = useState('task');
  const [selectedRange, setSelectedRange] = useState<any>(null);

  const [events, setEvents] = useState([
    {
      id: '1',
      title: 'Design Team Sync',
      start: new Date(new Date().setHours(10, 0, 0, 0)).toISOString(),
      end: new Date(new Date().setHours(11, 0, 0, 0)).toISOString(),
      backgroundColor: '#6E56CF',
      borderColor: '#6E56CF',
      extendedProps: { type: 'meeting' }
    },
    {
      id: '2',
      title: 'API Architecture Review',
      start: new Date(new Date().setDate(new Date().getDate() + 1)).toISOString(),
      allDay: true,
      backgroundColor: '#E68A1D',
      borderColor: '#E68A1D',
      extendedProps: { type: 'milestone' }
    },
    {
      id: '3',
      title: 'Client Demo',
      start: new Date(new Date().setDate(new Date().getDate() + 2)).setHours(14, 0, 0, 0),
      end: new Date(new Date().setDate(new Date().getDate() + 2)).setHours(15, 30, 0, 0),
      backgroundColor: '#3E9B4F',
      borderColor: '#3E9B4F',
      extendedProps: { type: 'presentation' }
    }
  ]);

  const handleDateSelect = (selectInfo: any) => {
    setSelectedRange(selectInfo);
    setModalTitle('');
    setCreateType('task');
    setIsCreateModalOpen(true);
  };

  const handleCreateClick = () => {
    const calendarApi = calendarRef.current?.getApi();
    const now = new Date();
    const start = new Date(now);
    const end = new Date(now);
    end.setHours(end.getHours() + 1);

    setSelectedRange({
      startStr: start.toISOString(),
      endStr: end.toISOString(),
      allDay: false,
      view: { calendar: calendarApi }
    });
    setModalTitle('');
    setCreateType('task');
    setIsCreateModalOpen(true);
  };

  const handleSaveEvent = () => {
    if (modalTitle.trim() && selectedRange) {
      let calendarApi = selectedRange.view.calendar;
      if (calendarApi && typeof calendarApi.unselect === 'function') {
        calendarApi.unselect();
      }
      
      setEvents([
        ...events,
        {
          id: String(Date.now()),
          title: modalTitle,
          start: selectedRange.startStr,
          end: selectedRange.endStr,
          allDay: selectedRange.allDay,
          backgroundColor: getEventColor(createType),
          borderColor: getEventColor(createType),
          extendedProps: { type: createType }
        }
      ]);
      setIsCreateModalOpen(false);
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'meeting': return '#6E56CF';
      case 'milestone': return '#E68A1D';
      case 'presentation': return '#3E9B4F';
      default: return '#6E56CF';
    }
  };

  const handleEventClick = (clickInfo: any) => {
    setSelectedEvent(clickInfo.event);
    setIsEditMode(false);
    setIsDetailsModalOpen(true);
  };

  const handleEditClick = () => {
    setEditTitle(selectedEvent.title);
    setEditType(selectedEvent.extendedProps?.type || 'task');
    setIsEditMode(true);
  };

  const handleUpdateEvent = () => {
    if (editTitle.trim() && selectedEvent) {
      setEvents(events.map(event => {
        if (event.id === selectedEvent.id) {
          return {
            ...event,
            title: editTitle,
            extendedProps: { ...event.extendedProps, type: editType }
          };
        }
        return event;
      }));
      
      // Update local state to reflect seamlessly
      setSelectedEvent((prev: any) => ({
        ...prev,
        title: editTitle,
        extendedProps: { ...prev.extendedProps, type: editType }
      }));
      
      setIsEditMode(false);
    }
  };

  const handleDeleteEvent = () => {
    if (selectedEvent) {
      setEvents(events.filter(event => event.id !== selectedEvent.id));
      setIsDetailsModalOpen(false);
      setSelectedEvent(null);
      setIsEditMode(false);
    }
  };

  const handleCloseDetails = () => {
    setIsDetailsModalOpen(false);
    setIsEditMode(false);
  };

  // Custom Toolbar Handlers
  const handlePrev = () => {
    const calendarApi = calendarRef.current?.getApi();
    calendarApi?.prev();
    setCurrentDateTitle(calendarApi?.view.title || '');
  };

  const handleNext = () => {
    const calendarApi = calendarRef.current?.getApi();
    calendarApi?.next();
    setCurrentDateTitle(calendarApi?.view.title || '');
  };

  const handleToday = () => {
    const calendarApi = calendarRef.current?.getApi();
    calendarApi?.today();
    setCurrentDateTitle(calendarApi?.view.title || '');
  };

  const changeView = (viewName: string) => {
    const calendarApi = calendarRef.current?.getApi();
    calendarApi?.changeView(viewName);
    setCurrentView(viewName);
    setCurrentDateTitle(calendarApi?.view.title || '');
  };

  // Custom Event Render
  const renderEventContent = (eventInfo: any) => {
    return (
      <div className="flex flex-col h-full w-full justify-start p-1 overflow-hidden transition-all filter drop-shadow-sm">
        <div className="flex items-center gap-1 font-semibold text-[11px] leading-tight tracking-wide text-white mb-0.5">
          {eventInfo.event.title}
        </div>
        {!eventInfo.event.allDay && (
          <div className="flex items-center gap-1 text-[9px] text-white/80 font-medium opacity-90">
             {eventInfo.timeText}
          </div>
        )}
      </div>
    );
  };

  // Setup initial title
  React.useEffect(() => {
    setTimeout(() => {
      const calendarApi = calendarRef.current?.getApi();
      if (calendarApi) {
        setCurrentDateTitle(calendarApi.view.title);
      }
    }, 100);
  }, []);

  return (
    <div className="h-full w-full flex flex-col relative rounded-2xl bg-workly-surface/30 backdrop-blur-xl border border-gray-800/40 p-6 shadow-2xl">
      
      {/* Custom Modern Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-workly-accent/20 flex items-center justify-center text-workly-accent">
              <CalendarIcon size={20} />
            </div>
            <h2 className="text-2xl font-display font-bold text-white tracking-tight">{currentDateTitle || 'Calendar'}</h2>
          </div>
          
          <div className="flex items-center gap-1 bg-workly-card/80 p-1 rounded-lg border border-gray-800/50">
            <button onClick={handlePrev} className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-md transition-colors">
              <ChevronLeft size={18} />
            </button>
            <button onClick={handleToday} className="px-3 py-1.5 text-xs font-semibold text-gray-300 hover:text-white hover:bg-gray-700/50 rounded-md transition-colors">
              Today
            </button>
            <button onClick={handleNext} className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-md transition-colors">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex bg-workly-card/80 p-1 rounded-lg border border-gray-800/50">
            <button 
              onClick={() => changeView('dayGridMonth')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${currentView === 'dayGridMonth' ? 'bg-workly-accent text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-700/50'}`}
            >
              Month
            </button>
            <button 
              onClick={() => changeView('timeGridWeek')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${currentView === 'timeGridWeek' ? 'bg-workly-accent text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-700/50'}`}
            >
              Week
            </button>
            <button 
              onClick={() => changeView('timeGridDay')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${currentView === 'timeGridDay' ? 'bg-workly-accent text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-700/50'}`}
            >
              Day
            </button>
          </div>
          
          <button 
            onClick={handleCreateClick}
            className="flex items-center gap-2 bg-workly-accent hover:bg-workly-accent/90 text-white px-4 py-2 rounded-lg font-medium text-sm transition-all shadow-lg shadow-workly-accent/20"
          >
            <Plus size={16} /> Create
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden premium-calendar-container animate-fade-in-up">
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          headerToolbar={false} /* Disabling default toolbar */
          initialView="timeGridWeek"
          editable={true}
          selectable={true}
          selectMirror={true}
          dayMaxEvents={true}
          weekends={true}
          events={events}
          select={handleDateSelect}
          eventClick={handleEventClick}
          eventContent={renderEventContent}
          height="100%"
          slotMinTime="06:00:00"
          nowIndicator={true}
          dayHeaderFormat={{ weekday: 'short', day: 'numeric' }}
        />
      </div>

      {/* Advanced Create Event Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-workly-card border border-gray-700 shadow-2xl rounded-2xl w-full max-w-md overflow-hidden transform animate-scale-in">
            <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between bg-workly-surface/50">
              <h3 className="text-lg font-display font-semibold text-white">New Event</h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-800 transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="p-6">
              <div className="mb-5">
                <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">Event Title</label>
                <input 
                  type="text" 
                  autoFocus
                  placeholder="e.g. Weekly Sync"
                  className="w-full bg-workly-bg border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-workly-accent/50 focus:border-workly-accent transition-all"
                  value={modalTitle}
                  onChange={(e) => setModalTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveEvent()}
                />
              </div>

              <div className="mb-5">
                <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">Event Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {['task', 'meeting', 'milestone', 'presentation'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setCreateType(type)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium capitalize transition-all border ${
                        createType === type 
                          ? 'bg-workly-card border-workly-accent text-white shadow-[0_0_0_1px_rgba(110,86,207,1)]' 
                          : 'bg-transparent border-gray-700/50 text-gray-400 hover:text-gray-200'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 rounded-lg bg-workly-bg/50 border border-gray-800 text-sm text-gray-300">
                <Clock size={16} className="text-workly-accent" />
                <span>
                  {selectedRange?.startStr && new Date(selectedRange.startStr).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - 
                  {selectedRange?.endStr && new Date(selectedRange.endStr).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
                <span className="ml-auto text-gray-500 text-[10px]">
                  {selectedRange?.startStr && new Date(selectedRange.startStr).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                </span>
              </div>
            </div>
            
            <div className="px-6 py-4 border-t border-gray-800 bg-workly-surface/30 flex justify-end gap-3">
              <button 
                onClick={() => setIsCreateModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveEvent}
                className="px-5 py-2 text-sm font-medium bg-workly-accent hover:bg-workly-accent/90 text-white rounded-lg shadow-lg shadow-workly-accent/20 transition-all font-display"
              >
                Create Event
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Event Details Modal */}
      {isDetailsModalOpen && selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-workly-card border border-gray-700 shadow-2xl rounded-2xl w-full max-w-md overflow-hidden transform animate-scale-in">
            <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between bg-workly-surface/50">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: selectedEvent.backgroundColor || 'var(--color-workly-accent)' }}></div>
                <h3 className="text-lg font-display font-semibold text-white">
                  {isEditMode ? 'Edit Event' : 'Event Details'}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {!isEditMode && (
                  <button 
                    onClick={handleEditClick}
                    className="text-gray-400 hover:text-white px-3 py-1 text-sm font-medium rounded hover:bg-gray-800 transition-colors"
                  >
                    Edit
                  </button>
                )}
                <button onClick={handleCloseDetails} className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-800 transition-colors ml-2">
                  <X size={18} />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {isEditMode ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">Event Title</label>
                    <input 
                      type="text" 
                      autoFocus
                      className="w-full bg-workly-bg border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-workly-accent/50 focus:border-workly-accent transition-all"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleUpdateEvent()}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">Event Type</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['task', 'meeting', 'milestone', 'presentation'].map((type) => (
                        <button
                          key={type}
                          onClick={() => setEditType(type)}
                          className={`px-3 py-2 rounded-lg text-sm font-medium capitalize transition-all border ${
                            editType === type 
                              ? 'bg-workly-card border-workly-accent text-white shadow-[0_0_0_1px_rgba(110,86,207,1)]' 
                              : 'bg-transparent border-gray-700/50 text-gray-400 hover:text-gray-200'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-display font-bold text-white mb-4">{selectedEvent.title}</h2>
                  
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 text-sm text-gray-300">
                      <Clock size={16} className="text-gray-500 mt-0.5" />
                      <div>
                        <div className="font-medium text-white mb-1">
                          {selectedEvent.startStr && new Date(selectedEvent.startStr).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
                        </div>
                        {selectedEvent.allDay ? (
                          <div className="text-gray-400">All Day</div>
                        ) : (
                          <div className="text-gray-400">
                            {selectedEvent.startStr && new Date(selectedEvent.startStr).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - 
                            {selectedEvent.endStr && new Date(selectedEvent.endStr).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </div>
                        )}
                      </div>
                    </div>

                    {selectedEvent.extendedProps?.type && (
                      <div className="flex items-center gap-3 text-sm">
                        <div className="w-16 text-gray-500 font-medium text-xs uppercase tracking-wider">Type</div>
                        <div className="bg-gray-800 text-gray-300 px-2.5 py-1 rounded capitalize text-xs font-medium">
                          {selectedEvent.extendedProps.type}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
            
            <div className="px-6 py-4 border-t border-gray-800 bg-workly-surface/30 flex justify-between items-center">
              {isEditMode ? (
                <>
                  <button 
                    onClick={() => setIsEditMode(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleUpdateEvent}
                    className="px-5 py-2 text-sm font-medium bg-workly-accent hover:bg-workly-accent/90 text-white rounded-lg shadow-lg shadow-workly-accent/20 transition-all font-display"
                  >
                    Update Event
                  </button>
                </>
              ) : (
                <>
                  <button 
                    onClick={handleDeleteEvent}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-workly-red hover:text-white hover:bg-workly-red hover:bg-opacity-20 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} /> Delete
                  </button>
                  <button 
                    onClick={handleCloseDetails}
                    className="px-5 py-2 text-sm font-medium bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-all"
                  >
                    Close
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
