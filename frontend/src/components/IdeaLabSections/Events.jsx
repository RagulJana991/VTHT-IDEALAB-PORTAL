import React from 'react';
import event1 from '../../assets/event-pdf/event-1.pdf';
import event2 from '../../assets/event-pdf/event-2.pdf';
import event3 from '../../assets/event-pdf/event-3.pdf';
import event4 from '../../assets/event-pdf/event-4.pdf';
import event7 from '../../assets/event-pdf/event-7.pdf';

const eventsData = [
  {
    sn: "1.",
    topic: "Ideation Workshop on Design Thinking and Engineering Applications using ARDUINO",
    participants: "First Year Students",
    count: "26",
    date: "05-11-2025 to 07-11-2025",
    venue: "Saravanavel Auditorium, VTHT",
    details: "Dr.V R Ravi, Dean Academics, Coordinator AICTE IDEA Lab, VTHT",
    report: event1
  },
  {
    sn: "2.",
    topic: "Engineering Ideation and prototyping workshop with ARDUINO",
    participants: "First Year Students",
    count: "30",
    date: "12-11-2025 to 14-11-2025",
    venue: "IOT Lab, VTHT",
    details: "Dr.V R Ravi, Dean Academics, Coordinator AICTE IDEA Lab, VTHT",
    report: event2
  },
  {
    sn: "3.",
    topic: "Skill Development Program on MATLAB & SIMULINK for Engineering Applications",
    participants: "First Year Students",
    count: "60",
    date: "17-11-2025 to 18-11-2025",
    venue: "IOT Lab, VTHT",
    details: "Dr.V R Ravi, Dean Academics, Coordinator AICTE IDEA Lab, VTHT",
    report: event3
  },
  {
    sn: "4.",
    topic: "Six days FDP on Hands-on Machine Learning and Deep Learning with Tensor flow for Engineering Innovation",
    participants: "Faculty",
    count: "50",
    date: "01-12-2025 to 06-12-2025",
    venue: "Computer Lab- 2nd Floor",
    details: "Mr. Arul Francis, Associate Director, D/&AI (Commercial Digital Health), Astra Zeneca India Private Limited, Chennai",
    report: event4
  },
  {
    sn: "5.",
    topic: "Six days FDP on Generative AI based Design thinking, prototype design and Early stage venture building",
    participants: "Faculty",
    count: "50",
    date: "08-12-2025 to 13-12-2025",
    venue: "Computer Lab- 2nd Floor",
    details: "Mr. Antony Thilak Arulsamy, Technical Lead, Ford Motor Private Limited, Chennai",
    report: "Report.pdf"
  },
  {
    sn: "6.",
    topic: "FDP on MATLAB & Simulink for Engineering Innovation: Image Processing, Signal Processing, AI Modelling, and Electric Vehicle Systems.",
    participants: "Faculty",
    count: "50",
    date: "15-12-2025 to 20-12-2025",
    venue: "Computer Lab- 2nd Floor",
    details: "Mr. Afzal S, Senior Application Engineer, ARK info Solutions Pvt Ltd",
    report: "Report.pdf"
  },
  {
    sn: "7.",
    topic: "Three days Ideation Workshop on Rapid Prototyping through design thinking with Arduino",
    participants: "Student",
    count: "30",
    date: "22-12-2025 to 24-12-2025",
    venue: "IOT Lab- 2nd Floor",
    details: "Dr.V R Ravi, Dean Academics, Coordinator AICTE IDEA Lab, VTHT",
    report: event7
  },
  {
    sn: "8.",
    topic: "THREE-DAY IDEATION WORKSHOP ON 3D PRINTING THROUGH DESIGN THINKING",
    participants: "Student",
    count: "30",
    date: "22-12-2025 to 24-12-2025",
    venue: "Computer Lab- 2nd Floor",
    details: "Dr.S Rajamanickam, Assistant Professor, Dept. of Mechanical Engineering, VTHT",
    report: "Report.pdf"
  },
  {
    sn: "9.",
    topic: "ENGINEERING IDEATION AND DESIGN THINKING WORKSHOP USING RASPBERRY PI",
    participants: "Student",
    count: "30",
    date: "23-01-2026 to 29-01-2026",
    venue: "IOT Lab- 2nd Floor",
    details: "Dr.V R Ravi, Dean Academics, Coordinator AICTE IDEA Lab, VTHT",
    report: ""
  },
  {
    sn: "10.",
    topic: "SMART PROTOTYPING THROUGH DESIGN THINKING WITH RASPBERRY PI",
    participants: "Student",
    count: "30",
    date: "27-01-2026 to 31-01-2026",
    venue: "IOT Lab- 2nd Floor",
    details: "Dr.V R Ravi, Dean Academics, Coordinator AICTE IDEA Lab, VTHT",
    report: ""
  },
  {
    sn: "11.",
    topic: "HANDS ON INNOVATION: RASPBERRY PI FOR DESIGN THINKERS",
    participants: "Student",
    count: "30",
    date: "30-01-2026 to 04-02-2026",
    venue: "IOT Lab- 2nd Floor",
    details: "Dr.V R Ravi, Dean Academics, Coordinator AICTE IDEA Lab, VTHT",
    report: ""
  },
  {
    sn: "12.",
    topic: "IDEATE, DESIGN, BUILD: RASPBERRY PI ENGINEERING WORKSHOP",
    participants: "Student",
    count: "30",
    date: "03-02-2026 to 07-02-2026",
    venue: "IOT Lab- 2nd Floor",
    details: "Dr.V R Ravi, Dean Academics, Coordinator AICTE IDEA Lab, VTHT",
    report: ""
  },
  {
    sn: "13.",
    topic: "IOT BASED ENGINEERING IDEATION",
    participants: "Student",
    count: "30",
    date: "06-02-2026 to 11-02-2026",
    venue: "IOT Lab- 2nd Floor",
    details: "Dr.V R Ravi, Dean Academics, Coordinator AICTE IDEA Lab, VTHT",
    report: ""
  },
  {
    sn: "14.",
    topic: "INNOVATING SMART SYSTEMS USING IOT",
    participants: "Student",
    count: "30",
    date: "26-02-2026 to 03-03-2026",
    venue: "IOT Lab- 2nd Floor",
    details: "Dr.V R Ravi, Dean Academics, Coordinator AICTE IDEA Lab, VTHT",
    report: ""
  },
  {
    sn: "16.",
    topic: "IDEA TO IOT: A DESIGN THINKING APPROACH",
    participants: "Student",
    count: "30",
    date: "02-03-2026 to 06-03-2026",
    venue: "IOT Lab- 2nd Floor",
    details: "Dr.V R Ravi, Dean Academics, Coordinator AICTE IDEA Lab, VTHT",
    report: ""
  },
  {
    sn: "17.",
    topic: "SMART PROTOTYPING AND IDEATION WITH IOT",
    participants: "Student",
    count: "30",
    date: "05-03-2026 to 10-03-2026",
    venue: "IOT Lab- 2nd Floor",
    details: "Dr.V R Ravi, Dean Academics, Coordinator AICTE IDEA Lab, VTHT",
    report: ""
  },
  {
    sn: "18.",
    topic: "SKILLING PROGRAM ON MATLAB & SIMULINK FOR SMART ENGINEERING APPLICATIONS",
    participants: "Student",
    count: "30",
    date: "16-02-2026 to 21-02-2026",
    venue: "IOT Lab- 2nd Floor",
    details: "Dr.V R Ravi, Dean Academics, Coordinator AICTE IDEA Lab, VTHT",
    report: ""
  },
  {
    sn: "19.",
    topic: "HANDS ON ENGINEERING SKILLING IN MODELLING, SIMULATION AND DESIGN USING MATLAB & SIMULINK",
    participants: "Student",
    count: "30",
    date: "16-02-2026 to 21-02-2026",
    venue: "COMPUTER LAB",
    details: "Dr.V R Ravi, Dean Academics, Coordinator AICTE IDEA Lab, VTHT",
    report: ""
  },
  {
    sn: "20.",
    topic: "ENGINEERING SYSTEM DESIGN USING MATLAB & SIMULINK",
    participants: "Student",
    count: "30",
    date: "16-02-2026 to 21-02-2026",
    venue: "COMPUTER LAB",
    details: "Dr.V R Ravi, Dean Academics, Coordinator AICTE IDEA Lab, VTHT",
    report: ""
  }
];

export default function Events() {
  return (
    <div className="section-container">
      <div className="boxy-table-wrapper">
        <table className="boxy-events-table">
          <thead>
            <tr className="main-header">
              <th colSpan="8">AICTE IDEA LAB Events AY 2025-2026</th>
            </tr>
            <tr className="sub-header">
              <th className="sn-col">S.No.</th>
              <th className="topic-col">Topic</th>
              <th className="participants-col">Participants</th>
              <th className="count-col">No. of Students/Faculty</th>
              <th className="date-col">Date</th>
              <th className="venue-col">Venue</th>
              <th className="details-col">Resource Person & Details</th>
              <th className="report-col">Report</th>
            </tr>
          </thead>
          <tbody>
            {eventsData.map((event, index) => (
              <tr key={index}>
                <td className="sn-cell">{event.sn}</td>
                <td className="topic-cell">{event.topic}</td>
                <td className="participants-cell">{event.participants}</td>
                <td className="count-cell">{event.count}</td>
                <td className="date-cell">{event.date}</td>
                <td className="venue-cell">{event.venue}</td>
                <td className="details-cell">{event.details}</td>
                <td className="report-cell">
                  {event.report && (
                    <a 
                      href={event.report} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="report-link"
                    >
                      Report.pdf
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
