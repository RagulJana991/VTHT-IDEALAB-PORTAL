import { useState, useEffect } from "react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { useNavigate } from "react-router-dom";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    Legend,
    AreaChart,
    Area
} from "recharts";

import API_BASE_URL from "../../config/api";

function AdminAnalytics() {
    const navigate = useNavigate();
    const [showPreview, setShowPreview] = useState(false);
    const [selectedEventId, setSelectedEventId] = useState("");
    const [events, setEvents] = useState([]);
    const [analyticsData, setAnalyticsData] = useState(null);
    const [fetching, setFetching] = useState(true);

    const COLORS = ["#2563eb", "#16a34a", "#f59e0b", "#d97706", "#dc2626", "#800000"];

    /* ================= FETCH ANALYTICS DATA ================= */
    useEffect(() => {
        const fetchData = async () => {
            setFetching(true);
            try {
                const [eventsRes, analyticsRes] = await Promise.all([
                    fetch(`${API_BASE_URL}/api/events/list.php`),
                    fetch(`${API_BASE_URL}/api/analytics/stats.php`)
                ]);

                const eventsResult = await eventsRes.json();
                const analyticsResult = await analyticsRes.json();

                if (eventsResult.status === "success") setEvents(eventsResult.data);
                if (analyticsResult.status === "success") setAnalyticsData(analyticsResult.data);

            } catch (error) {
                console.error("Scale Analytics Error:", error);
            } finally {
                setFetching(false);
            }
        };
        fetchData();
    }, []);

    const handleExportExcel = () => {
        if (!analyticsData || events.length === 0) return;
        
        const headers = ["Event", "Registrations", "Attendance", "Feedback", "Certificates", "Status"];
        const rows = filteredEvents.map(event => {
            const approved = parseInt(event.approved_regs) || 0;
            const present = parseInt(event.present_count) || 0;
            const feedbackCount = parseInt(event.feedback_count) || 0;
            const attendancePer = approved > 0 ? Math.round((present / approved) * 100) : 0;
            const feedbackPer = present > 0 ? Math.round((feedbackCount / present) * 100) : 0;

            return [
                event.event_name,
                event.total_regs,
                `${present} (${attendancePer}%)`,
                `${feedbackCount} (${feedbackPer}%)`,
                event.certs_count || 0,
                event.status
            ];
        });

        const csvContent = "data:text/csv;charset=utf-8," 
            + headers.join(",") + "\n"
            + rows.map(r => r.map(c => `"${c}"`).join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `analytics_report_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Filter Logic
    const filteredEvents = selectedEventId
        ? events.filter(e => e.id.toString() === selectedEventId)
        : events;

    // Global Stat Calculations (Fallback to local if summary not yet fetched)
    const summary = selectedEventId && filteredEvents.length > 0
        ? {
            total_events: 1,
            total_regs: parseInt(filteredEvents[0].total_regs) || 0,
            attendance_rate: parseInt(filteredEvents[0].approved_regs) > 0
                ? Math.min(100, Math.round(((parseInt(filteredEvents[0].present_count) || 0) / parseInt(filteredEvents[0].approved_regs)) * 100)) + "%"
                : "0%",
            feedback_rate: parseInt(filteredEvents[0].present_count) > 0
                ? Math.min(100, Math.round(((parseInt(filteredEvents[0].feedback_count) || 0) / parseInt(filteredEvents[0].present_count)) * 100)) + "%"
                : "0%",
            certs_issued: parseInt(filteredEvents[0].certs_count) || 0
        }
        : (analyticsData?.summary || {
            total_events: events.length,
            total_regs: events.reduce((sum, e) => sum + (parseInt(e.total_regs) || 0), 0),
            attendance_rate: "0%",
            feedback_rate: "0%",
            certs_issued: events.reduce((sum, e) => sum + (parseInt(e.certs_count) || 0), 0)
        });

    return (
        <>
            <Card>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
                    <div>
                        <div style={{ fontSize: "20px", fontWeight: "700" }}>Reports & Analytics</div>
                        <div style={{ fontSize: "13px", color: "#6b7280", marginTop: "4px" }}>Performance Monitoring, Compliance & Inspection Readiness</div>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center", justifyContent: "flex-end" }}>
                        <select
                            style={filterStyle}
                            value={selectedEventId}
                            onChange={(e) => setSelectedEventId(e.target.value)}
                        >
                            <option value="">All Events</option>
                            {events.map(ev => (
                                <option key={ev.id} value={ev.id}>{ev.event_name}</option>
                            ))}
                        </select>
                        <Button onClick={() => window.location.reload()}>Refresh Data</Button>
                    </div>
                </div>
            </Card>

            <Card>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px" }}>
                    <SummaryItem label="Total Events" value={summary.total_events} />
                    <SummaryItem label="Total Registrations" value={summary.total_regs} />
                    <SummaryItem label="Attendance Rate" value={summary.attendance_rate} />
                    <SummaryItem label="Feedback Completion" value={summary.feedback_rate} />
                    <SummaryItem label="Certificates Issued" value={summary.certs_issued} />
                </div>
            </Card>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "16px", marginBottom: "20px" }}>
                <Card>
                    <h3 style={sectionHeading}>Event-wise Participation</h3>
                    <div style={{ height: "300px", width: "100%", position: "relative", minWidth: 0 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analyticsData?.participation || []}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="event_name" hide />
                                <YAxis />
                                <Tooltip cursor={{ fill: '#f3f4f6' }} />
                                <Legend />
                                <Bar dataKey="total" fill="#9ca3af" name="Total Regs" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="approved" fill="#2563eb" name="Approved" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card>
                    <h3 style={sectionHeading}>Registration Trends</h3>
                    <div style={{ height: "300px", width: "100%", position: "relative", minWidth: 0 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={analyticsData?.trends || []}>
                                <CartesianGrid strokeDasharray="1 1" stroke="#e5e7eb" />
                                <XAxis dataKey="date" fontSize={11} tick={{ fill: '#6b7280' }} />
                                <YAxis fontSize={11} tick={{ fill: '#6b7280' }} />
                                <Tooltip />
                                <Line 
                                    type="linear" 
                                    dataKey="count" 
                                    stroke="#800000" 
                                    strokeWidth={2}
                                    dot={{ r: 4, fill: '#800000', strokeWidth: 1, shape: 'rect' }}
                                    activeDot={{ r: 6, fill: '#800000' }}
                                    name="Daily Regs" 
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card>
                    <h3 style={sectionHeading}>Attendance vs Absentees</h3>
                    <div style={{ height: "300px", width: "100%", position: "relative", minWidth: 0 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={analyticsData?.attendance || []}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="count"
                                    nameKey="status"
                                    label
                                >
                                    {analyticsData?.attendance?.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.status === 'Present' ? '#16a34a' : '#dc2626'} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card>
                    <h3 style={sectionHeading}>User Feedback Ratings</h3>
                    <div style={{ height: "300px", width: "100%", position: "relative", minWidth: 0 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analyticsData?.feedback || []}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="rating" label={{ value: 'Rating (1-5)', position: 'insideBottom', offset: -5 }} />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="count" fill="#f59e0b" name="Submissions" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>

            <Card>
                <h3 style={sectionHeading}>Detailed Event Analytics</h3>
                <div style={{ overflowX: "auto" }}>
                    <table style={tableStyle}>
                        <thead>
                            <tr>
                                <th style={th}>Event</th>
                                <th style={th}>Registrations</th>
                                <th style={th}>Attendance</th>
                                <th style={th}>Feedback</th>
                                <th style={th}>Certificates</th>
                                <th style={th}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {fetching ? (
                                <tr><td colSpan="6" style={{ textAlign: "center", padding: "20px" }}>Loading real-time stats...</td></tr>
                            ) : filteredEvents.map(event => {
                                const total = parseInt(event.total_regs) || 0;
                                const approved = parseInt(event.approved_regs) || 0;
                                const present = parseInt(event.present_count) || 0;
                                const feedbackCount = parseInt(event.feedback_count) || 0;

                                const attendancePer = approved > 0 ? Math.round((present / approved) * 100) : 0;
                                const feedbackPer = present > 0 ? Math.round((feedbackCount / present) * 100) : 0;

                                return (
                                    <tr key={event.id}>
                                        <td style={td}>{event.event_name}</td>
                                        <td style={td}>{total}</td>
                                        <td style={td}>{present} ({attendancePer}%)</td>
                                        <td style={td}>{feedbackCount} ({feedbackPer}%)</td>
                                        <td style={td}>{event.certs_count || 0}</td>
                                        <td style={td}>{event.status}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Card>
                <h3 style={sectionHeading}>Export Options</h3>
                <div style={{ display: "flex", gap: "16px" }}>
                    <Button onClick={() => {
                        const url = selectedEventId 
                            ? `${API_BASE_URL}/api/analytics/event_report.php?event_id=${selectedEventId}`
                            : `${API_BASE_URL}/api/analytics/all_events_report.php`;
                        window.open(url, '_blank');
                    }}>Export PDF</Button>
                    <Button variant="secondary" onClick={handleExportExcel}>Export Excel</Button>
                </div>
            </Card>
        </>
    );
}

function SummaryItem({ label, value }) {
    return (
        <div>
            <div style={{ fontSize: "12px", color: "#6b7280" }}>{label}</div>
            <div style={{ fontSize: "22px", fontWeight: "700" }}>{value}</div>
        </div>
    );
}

const filterStyle = { padding: "8px 10px", borderRadius: "6px", border: "1px solid #d1d5db", fontSize: "13px" };
const tableStyle = { width: "100%", borderCollapse: "collapse", fontSize: "13px" };
const th = { textAlign: "left", padding: "10px", backgroundColor: "#f9fafb", borderBottom: "1px solid #e5e7eb" };
const td = { padding: "10px", borderBottom: "1px solid #e5e7eb" };
const sectionHeading = { fontSize: "16px", fontWeight: "700", marginTop: "-2px", marginBottom: "20px", color: "#111827" };

export default AdminAnalytics;
