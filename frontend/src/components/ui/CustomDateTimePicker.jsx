import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X, Calendar } from 'lucide-react';

const CustomDateTimePicker = ({ value, onChange, label, mode = "datetime", minDate = null, selectionStart = null, disabled = false, placeholder = null, minTime = null, maxTime = null }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [viewDate, setViewDate] = useState(new Date(value || new Date()));
    const [tempDate, setTempDate] = useState(value ? new Date(value) : null);
    const [hours, setHours] = useState(value ? new Date(value).getHours() : "");
    const [minutes, setMinutes] = useState(value ? new Date(value).getMinutes() : "");
    const [hoveredDate, setHoveredDate] = useState(null);
    const containerRef = useRef(null);

    // Auto-preselect today if empty when opening
    useEffect(() => {
        if (isOpen && !value && !tempDate) {
            const today = new Date();
            setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));
        }
    }, [isOpen, value]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

    const handlePrevMonth = (e) => {
        e.stopPropagation();
        setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
    };

    const handleNextMonth = (e) => {
        e.stopPropagation();
        setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
    };

    const handleDateSelect = (day) => {
        const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);

        // Check minDate restriction
        if (minDate) {
            const minDateOnly = new Date(minDate);
            minDateOnly.setHours(0, 0, 0, 0);
            const selectedDateOnly = new Date(newDate);
            selectedDateOnly.setHours(0, 0, 0, 0);

            if (selectedDateOnly < minDateOnly) return;
        }

        setTempDate(newDate);
        if (mode === "date") {
            onChange(newDate);
            setIsOpen(false);
        }
    };

    const handleApply = () => {
        if (!tempDate) return;
        if (mode === "datetime" && (hours === "" || minutes === "")) return;

        const finalDate = new Date(tempDate);
        if (mode === "datetime") {
            const h = parseInt(hours);
            const m = parseInt(minutes);

            if (minTime) {
                const [minH, minM] = minTime.split(':').map(Number);
                if (h < minH || (h === minH && m < minM)) {
                    alert(`Time must be after ${minTime}`);
                    return;
                }
            }
            if (maxTime) {
                const [maxH, maxM] = maxTime.split(':').map(Number);
                if (h > maxH || (h === maxH && m > maxM)) {
                    alert(`Time must be before ${maxTime}`);
                    return;
                }
            }

            finalDate.setHours(h, m, 0, 0);
        } else {
            finalDate.setHours(0, 0, 0, 0);
        }
        onChange(finalDate);
        setIsOpen(false);
    };

    const clearSelection = (e) => {
        e.stopPropagation();
        setTempDate(null);
        setHours("");
        setMinutes("");
        onChange(null);
        setIsOpen(false);
    };

    const renderCalendar = () => {
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth();
        const days = [];
        const totalDays = daysInMonth(year, month);
        const firstDay = firstDayOfMonth(year, month);

        for (let i = 0; i < firstDay; i++) {
            days.push(<div key={`empty-${i}`} className="cal-day empty"></div>);
        }

        const todayOnly = new Date();
        todayOnly.setHours(0, 0, 0, 0);

        const currentMinDate = minDate ? new Date(minDate) : null;
        if (currentMinDate) currentMinDate.setHours(0, 0, 0, 0);

        const startOnly = selectionStart ? new Date(selectionStart) : null;
        if (startOnly) startOnly.setHours(0, 0, 0, 0);

        const activeEnd = tempDate || hoveredDate;
        const endOnly = activeEnd ? new Date(activeEnd) : null;
        if (endOnly) endOnly.setHours(0, 0, 0, 0);

        for (let d = 1; d <= totalDays; d++) {
            const dateObj = new Date(year, month, d);
            const isSelected = tempDate && tempDate.toDateString() === dateObj.toDateString();
            const isToday = todayOnly.toDateString() === dateObj.toDateString();
            const dayOfWeek = dateObj.getDay();
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

            const isPast = currentMinDate && dateObj < currentMinDate;
            const inRange = startOnly && endOnly && dateObj >= startOnly && dateObj <= endOnly;
            const isRangeStart = startOnly && dateObj.toDateString() === startOnly.toDateString();
            const isRangeEnd = endOnly && dateObj.toDateString() === endOnly.toDateString();

            days.push(
                <div
                    key={d}
                    className={`cal-day ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''} ${isWeekend ? 'target-day' : ''} ${isPast ? 'disabled-date' : ''} ${inRange ? 'in-range' : ''} ${isRangeStart ? 'range-start' : ''} ${isRangeEnd ? 'range-end' : ''}`}
                    onClick={() => !isPast && handleDateSelect(d)}
                    onMouseEnter={() => !isPast && setHoveredDate(dateObj)}
                    onMouseLeave={() => setHoveredDate(null)}
                >
                    {d}
                </div>
            );
        }
        return days;
    };

    return (
        <div className={`cal-picker-wrapper ${disabled ? 'cal-disabled-wrapper' : ''}`} ref={containerRef}>
            {label && <label className="cal-label-generic">{label}</label>}
            <div
                className={`cal-input-display ${disabled ? 'disabled-input' : ''}`}
                onClick={() => !disabled && setIsOpen(!isOpen)}
            >
                <div className="cal-placeholder-text">
                    {value ? (mode === "datetime" ?
                        value.toLocaleString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) :
                        value.toLocaleDateString('en-GB')) :
                        (placeholder || `Select ${mode === 'datetime' ? 'Date & Time' : 'Date'}`)}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {value && !disabled && <X size={14} className="cal-clear-x" onClick={clearSelection} />}
                    <Calendar size={16} color="#6b7280" style={{ cursor: 'pointer' }} />
                </div>
            </div>

            {isOpen && (
                <div className="cal-popup-card animate-in-lite">
                    <div className="cal-nav-header">
                        <ChevronLeft size={16} className="cal-nav-arrow" onClick={handlePrevMonth} />
                        <span className="cal-month-title">
                            {viewDate.toLocaleString('default', { month: 'long' })} {viewDate.getFullYear()}
                        </span>
                        <ChevronRight size={16} className="cal-nav-arrow" onClick={handleNextMonth} />
                    </div>

                    <div className="cal-week-row">
                        {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(day => (
                            <span key={day} className={day === 'SUN' || day === 'SAT' ? 'target-label' : ''}>{day}</span>
                        ))}
                    </div>

                    <div className="cal-days-grid">
                        {renderCalendar()}
                    </div>

                    {mode === "datetime" && (
                        <div className="cal-time-box">
                            <div className="cal-time-label">Set Time (08:30 - 15:30)</div>
                            <div className="cal-time-controls">
                                <select className="cal-time-sel" value={hours} onChange={e => setHours(e.target.value)}>
                                    <option value="">Hr</option>
                                    {Array.from({ length: 24 }, (_, i) => i)
                                        .filter(h => {
                                            if (!minTime && !maxTime) return true;
                                            const [minH] = minTime?.split(':') || [0];
                                            const [maxH] = maxTime?.split(':') || [23];
                                            return h >= Number(minH) && h <= Number(maxH);
                                        })
                                        .map(i => (
                                            <option key={i} value={i}>
                                                {(i % 12 || 12).toString().padStart(2, '0')} {i >= 12 ? 'PM' : 'AM'}
                                            </option>
                                        ))}
                                </select>
                                <span className="cal-divider">:</span>
                                <select className="cal-time-sel" value={minutes} onChange={e => setMinutes(e.target.value)}>
                                    <option value="">Min</option>
                                    {Array.from({ length: 60 }, (_, i) => i)
                                        .filter(m => {
                                            if (!hours || (!minTime && !maxTime)) return true;
                                            const h = Number(hours);
                                            const [minH, minM] = minTime?.split(':').map(Number) || [0, 0];
                                            const [maxH, maxM] = maxTime?.split(':').map(Number) || [23, 59];
                                            if (h === minH) return m >= minM;
                                            if (h === maxH) return m <= maxM;
                                            return true;
                                        })
                                        .map(i => (
                                            <option key={i} value={i}>{i.toString().padStart(2, '0')}</option>
                                        ))}
                                </select>
                            </div>
                        </div>
                    )}

                    <div className="cal-footer-btns">
                        <button type="button" className="cal-btn-cancel" onClick={() => setIsOpen(false)}>Cancel</button>
                        <button type="button" className="cal-btn-apply" onClick={handleApply}>Apply</button>
                    </div>
                </div>
            )}

            <style dangerouslySetInnerHTML={{
                __html: `
                .cal-picker-wrapper { position: relative; width: 100%; transition: opacity 0.2s; }
                .cal-disabled-wrapper { opacity: 0.6; pointer-events: none; }
                .disabled-input { background: #f3f4f6 !important; cursor: not-allowed !important; }
                .cal-label-generic { display: block; font-size: 13px; font-weight: 600; color: #374151; margin-bottom: 6px; }
                .cal-input-display { 
                    display: flex; align-items: center; justify-content: space-between;
                    padding: 8px 12px; border: 1px solid #d1d5db; border-radius: 8px;
                    background: #fff; cursor: pointer; height: 42px; box-sizing: border-box;
                    font-size: 14px; color: #1f2937;
                }
                .cal-placeholder-text {
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    flex: 1;
                }
                .cal-clear-x { color: #9ca3af; transition: color 0.2s; margin-right: 4px; }
                .cal-clear-x:hover { color: #ef4444; }

                .cal-popup-card {
                    position: absolute; top: calc(100% + 10px); left: 0;
                    width: 320px; background: #fff; border-radius: 12px;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.1); border: 1px solid #f1f5f9;
                    z-index: 1000; padding: 20px; user-select: none;
                }
                .cal-nav-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
                .cal-nav-arrow { cursor: pointer; color: #64748b; }
                .cal-month-title { font-weight: 700; color: #0f172a; font-size: 15px; }

                .cal-week-row { display: grid; grid-template-columns: repeat(7, 1fr); margin-bottom: 12px; }
                .cal-week-row span { text-align: center; font-size: 10px; font-weight: 800; color: #94a3b8; }
                .target-label { color: #ef4444 !important; }

                .cal-days-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; }
                .cal-day { 
                    aspect-ratio: 1; display: flex; align-items: center; justify-content: center;
                    font-size: 13px; border-radius: 50%; cursor: pointer; transition: all 0.2s;
                    color: #475569; position: relative; z-index: 2;
                }
                .cal-day:hover:not(.empty):not(.disabled-date) { background: #f1f5f9; color: #0f172a; }
                .cal-day.selected { background: #1e40af !important; color: #ffffff !important; font-weight: 800; }
                .cal-day.target-day { color: #ef4444; }
                .cal-day.today { font-weight: 800; border: 1.5px solid #1e40af; }
                .disabled-date { color: #cbd5e1 !important; cursor: not-allowed !important; }

                .cal-day.in-range { background: #eff6ff; border-radius: 0; position: relative; }
                .cal-day.range-start { border-top-left-radius: 50%; border-bottom-left-radius: 50%; background: #1e40af !important; color: #fff !important; }
                .cal-day.range-end { border-top-right-radius: 50%; border-bottom-right-radius: 50%; background: #1e40af !important; color: #fff !important; }
                .cal-day.in-range:not(.selected):hover { background: #dbeafe; }

                .cal-time-box { margin-top: 20px; border-top: 1px solid #f1f5f9; padding-top: 15px; }
                .cal-time-label { font-size: 13px; font-weight: 700; color: #1e293b; margin-bottom: 12px; }
                .cal-time-controls { display: flex; align-items: center; gap: 10px; }
                .cal-time-sel { 
                    flex: 1; height: 38px; border: 1px solid #f1f5f9; border-radius: 20px;
                    background: #f8fafc; font-size: 13px; color: #64748b; padding-left: 12px;
                    outline: none; -webkit-appearance: none;
                }
                .cal-divider { color: #cbd5e1; font-weight: 700; }

                .cal-footer-btns { display: flex; gap: 10px; margin-top: 24px; }
                .cal-btn-cancel, .cal-btn-apply { flex: 1; height: 40px; border-radius: 12px; font-size: 13px; font-weight: 700; cursor: pointer; transition: all 0.2s; }
                .cal-btn-cancel { background: #f3f4f6; border: 1px solid #d1d5db; color: #374151; }
                .cal-btn-cancel:hover { background: #e5e7eb; }
                .cal-btn-apply { background: #1e40af; border: none; color: #ffffff; }
                .cal-btn-apply:hover { background: #1e3a8a; }

                @keyframes animateInLite { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: translateY(0); } }
                .animate-in-lite { animation: animateInLite 0.2s ease-out; }
            ` }} />
        </div>
    );
};

export default CustomDateTimePicker;
