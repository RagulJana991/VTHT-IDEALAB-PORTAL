// report_generator/svg_assets.js

module.exports = {
  // Figure 3.2: System Architecture Diagram
  fig3_2_Architecture: `
    <svg width="680" height="340" viewBox="0 0 680 340" xmlns="http://www.w3.org/2000/svg" style="max-width:100%; height:auto;">
      <defs>
        <linearGradient id="gradTop" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#1e3a8a"/>
          <stop offset="100%" stop-color="#3b82f6"/>
        </linearGradient>
        <linearGradient id="gradMid" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#0f766e"/>
          <stop offset="100%" stop-color="#14b8a6"/>
        </linearGradient>
        <linearGradient id="gradSec" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#b45309"/>
          <stop offset="100%" stop-color="#f59e0b"/>
        </linearGradient>
        <linearGradient id="gradDb" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#4338ca"/>
          <stop offset="100%" stop-color="#6366f1"/>
        </linearGradient>
        <filter id="shadow" x="-5%" y="-5%" width="110%" height="115%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000000" flood-opacity="0.12"/>
        </filter>
        <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#475569"/>
        </marker>
        <marker id="arrowBlue" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#1e3a8a"/>
        </marker>
      </defs>

      <!-- Background container -->
      <rect x="5" y="5" width="670" height="330" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>

      <!-- TIER 1: PRESENTATION LAYER -->
      <rect x="20" y="18" width="640" height="66" rx="6" fill="#ffffff" stroke="#93c5fd" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="20" y="18" width="640" height="22" rx="6" fill="url(#gradTop)"/>
      <text x="340" y="34" font-family="Arial, sans-serif" font-size="10.5" font-weight="bold" fill="#ffffff" text-anchor="middle">TIER 1: PRESENTATION & CLIENT LAYER (REACT 19 SPA + VITE 8)</text>
      
      <rect x="30" y="46" width="115" height="30" rx="4" fill="#eff6ff" stroke="#3b82f6"/>
      <text x="87" y="59" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#1e3a8a" text-anchor="middle">Student / Public Portal</text>
      <text x="87" y="70" font-family="Arial, sans-serif" font-size="7" fill="#475569" text-anchor="middle">WebAuthn / QR / Profile</text>

      <rect x="155" y="46" width="115" height="30" rx="4" fill="#eff6ff" stroke="#3b82f6"/>
      <text x="212" y="59" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#1e3a8a" text-anchor="middle">Admin Dashboard</text>
      <text x="212" y="70" font-family="Arial, sans-serif" font-size="7" fill="#475569" text-anchor="middle">Analytics / Labs / Approvals</text>

      <rect x="280" y="46" width="115" height="30" rx="4" fill="#eff6ff" stroke="#3b82f6"/>
      <text x="337" y="59" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#1e3a8a" text-anchor="middle">Faculty / Mentor Desk</text>
      <text x="337" y="70" font-family="Arial, sans-serif" font-size="7" fill="#475569" text-anchor="middle">Project Review / Evaluation</text>

      <rect x="405" y="46" width="115" height="30" rx="4" fill="#eff6ff" stroke="#3b82f6"/>
      <text x="462" y="59" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#1e3a8a" text-anchor="middle">Attendance Portal</text>
      <text x="462" y="70" font-family="Arial, sans-serif" font-size="7" fill="#475569" text-anchor="middle">Live Session Marking</text>

      <rect x="530" y="46" width="120" height="30" rx="4" fill="#eff6ff" stroke="#3b82f6"/>
      <text x="590" y="59" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#1e3a8a" text-anchor="middle">Device Telemetry</text>
      <text x="590" y="70" font-family="Arial, sans-serif" font-size="7" fill="#475569" text-anchor="middle">SHA-256 Fingerprint</text>

      <!-- Connecting arrows Tier 1 -> Tier 2 -->
      <line x1="180" y1="84" x2="180" y2="108" stroke="#1e3a8a" stroke-width="1.5" marker-end="url(#arrowBlue)"/>
      <line x1="340" y1="84" x2="340" y2="108" stroke="#1e3a8a" stroke-width="1.5" marker-end="url(#arrowBlue)"/>
      <line x1="500" y1="84" x2="500" y2="108" stroke="#1e3a8a" stroke-width="1.5" marker-end="url(#arrowBlue)"/>
      <text x="340" y="101" font-family="Arial, sans-serif" font-size="7.5" fill="#1e3a8a" text-anchor="middle" font-weight="bold">HTTPS / RESTful JSON Payloads</text>

      <!-- TIER 2: APPLICATION & MICROSERVICES LAYER -->
      <rect x="20" y="110" width="640" height="106" rx="6" fill="#ffffff" stroke="#5eead4" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="20" y="110" width="640" height="22" rx="6" fill="url(#gradMid)"/>
      <text x="340" y="125" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#ffffff" text-anchor="middle">TIER 2: APPLICATION & CONTROLLER LAYER (PHP 8.0 REST API ENGINES)</text>

      <!-- Microservice boxes -->
      <rect x="30" y="138" width="95" height="34" rx="4" fill="#f0fdfa" stroke="#14b8a6"/>
      <text x="77" y="151" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#0f766e" text-anchor="middle">Auth Engine</text>
      <text x="77" y="163" font-family="Arial, sans-serif" font-size="6.5" fill="#475569" text-anchor="middle">WebAuthn / Bcrypt</text>

      <rect x="135" y="138" width="100" height="34" rx="4" fill="#f0fdfa" stroke="#14b8a6"/>
      <text x="185" y="151" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#0f766e" text-anchor="middle">Anti-Proxy Engine</text>
      <text x="185" y="163" font-family="Arial, sans-serif" font-size="6.5" fill="#475569" text-anchor="middle">Device Lock (1-Hr)</text>

      <rect x="245" y="138" width="100" height="34" rx="4" fill="#f0fdfa" stroke="#14b8a6"/>
      <text x="295" y="151" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#0f766e" text-anchor="middle">Attendance Engine</text>
      <text x="295" y="163" font-family="Arial, sans-serif" font-size="6.5" fill="#475569" text-anchor="middle">mark.php / FN-AN</text>

      <rect x="355" y="138" width="95" height="34" rx="4" fill="#f0fdfa" stroke="#14b8a6"/>
      <text x="402" y="151" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#0f766e" text-anchor="middle">Lab Access API</text>
      <text x="402" y="163" font-family="Arial, sans-serif" font-size="6.5" fill="#475569" text-anchor="middle">3D/CNC/Drone/AR</text>

      <rect x="460" y="138" width="95" height="34" rx="4" fill="#f0fdfa" stroke="#14b8a6"/>
      <text x="507" y="151" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#0f766e" text-anchor="middle">Event Engine</text>
      <text x="507" y="163" font-family="Arial, sans-serif" font-size="6.5" fill="#475569" text-anchor="middle">Single-use Tokens</text>

      <rect x="565" y="138" width="85" height="34" rx="4" fill="#f0fdfa" stroke="#14b8a6"/>
      <text x="607" y="151" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#0f766e" text-anchor="middle">Skill Engine</text>
      <text x="607" y="163" font-family="Arial, sans-serif" font-size="6.5" fill="#475569" text-anchor="middle">Points & Awards</text>

      <!-- Subservices row -->
      <rect x="30" y="178" width="195" height="30" rx="4" fill="#fffbeb" stroke="#f59e0b"/>
      <text x="127" y="191" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#b45309" text-anchor="middle">EventEmailService (PHPMailer)</text>
      <text x="127" y="202" font-family="Arial, sans-serif" font-size="6.5" fill="#78350f" text-anchor="middle">STARTTLS SMTP / Automated Invitations</text>

      <rect x="235" y="178" width="195" height="30" rx="4" fill="#fffbeb" stroke="#f59e0b"/>
      <text x="332" y="191" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#b45309" text-anchor="middle">Certificate & Badge Generator</text>
      <text x="332" y="202" font-family="Arial, sans-serif" font-size="6.5" fill="#78350f" text-anchor="middle">QR Verification / Dynamic PDF/JPEG</text>

      <rect x="440" y="178" width="210" height="30" rx="4" fill="#fffbeb" stroke="#f59e0b"/>
      <text x="545" y="191" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#b45309" text-anchor="middle">Analytics & Reporting Exporter</text>
      <text x="545" y="202" font-family="Arial, sans-serif" font-size="6.5" fill="#78350f" text-anchor="middle">Excel Spreadsheet / Audit Logs / CSV</text>

      <!-- Connecting arrows Tier 2 -> Tier 3 -->
      <line x1="200" y1="216" x2="200" y2="238" stroke="#4338ca" stroke-width="1.5" marker-end="url(#arrow)"/>
      <line x1="340" y1="216" x2="340" y2="238" stroke="#4338ca" stroke-width="1.5" marker-end="url(#arrow)"/>
      <line x1="500" y1="216" x2="500" y2="238" stroke="#4338ca" stroke-width="1.5" marker-end="url(#arrow)"/>
      <text x="340" y="231" font-family="Arial, sans-serif" font-size="7.5" fill="#4338ca" text-anchor="middle" font-weight="bold">PDO Prepared Statements / SQL Transactions</text>

      <!-- TIER 3: DATA & STORAGE LAYER -->
      <rect x="20" y="240" width="640" height="78" rx="6" fill="#ffffff" stroke="#c7d2fe" stroke-width="1.5" filter="url(#shadow)"/>
      <rect x="20" y="240" width="640" height="22" rx="6" fill="url(#gradDb)"/>
      <text x="340" y="255" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#ffffff" text-anchor="middle">TIER 3: PERSISTENT STORAGE LAYER (MARIADB / MYSQL + FILE SYSTEM)</text>

      <rect x="30" y="268" width="115" height="42" rx="4" fill="#eef2ff" stroke="#6366f1"/>
      <text x="87" y="282" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#4338ca" text-anchor="middle">Core Master Tables</text>
      <text x="87" y="293" font-family="Arial, sans-serif" font-size="6.5" fill="#475569" text-anchor="middle">studentsil, admins</text>
      <text x="87" y="303" font-family="Arial, sans-serif" font-size="6.5" fill="#475569" text-anchor="middle">departments, academic_yr</text>

      <rect x="155" y="268" width="115" height="42" rx="4" fill="#eef2ff" stroke="#6366f1"/>
      <text x="212" y="282" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#4338ca" text-anchor="middle">Events & Attendance</text>
      <text x="212" y="293" font-family="Arial, sans-serif" font-size="6.5" fill="#475569" text-anchor="middle">eventsil, attendanceil</text>
      <text x="212" y="303" font-family="Arial, sans-serif" font-size="6.5" fill="#475569" text-anchor="middle">registrationsil (Tokens)</text>

      <rect x="280" y="268" width="115" height="42" rx="4" fill="#eef2ff" stroke="#6366f1"/>
      <text x="337" y="282" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#4338ca" text-anchor="middle">Biometric Auth Store</text>
      <text x="337" y="293" font-family="Arial, sans-serif" font-size="6.5" fill="#475569" text-anchor="middle">student_biometric_cred</text>
      <text x="337" y="303" font-family="Arial, sans-serif" font-size="6.5" fill="#475569" text-anchor="middle">WebAuthn Keys & Counters</text>

      <rect x="405" y="268" width="115" height="42" rx="4" fill="#eef2ff" stroke="#6366f1"/>
      <text x="462" y="282" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#4338ca" text-anchor="middle">Lab & Skill Stores</text>
      <text x="462" y="293" font-family="Arial, sans-serif" font-size="6.5" fill="#475569" text-anchor="middle">awards_master, skills</text>
      <text x="462" y="303" font-family="Arial, sans-serif" font-size="6.5" fill="#475569" text-anchor="middle">lab_access_requests</text>

      <rect x="530" y="268" width="120" height="42" rx="4" fill="#eef2ff" stroke="#6366f1"/>
      <text x="590" y="282" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#4338ca" text-anchor="middle">Artifacts Storage</text>
      <text x="590" y="293" font-family="Arial, sans-serif" font-size="6.5" fill="#475569" text-anchor="middle">/uploads (Brochures)</text>
      <text x="590" y="303" font-family="Arial, sans-serif" font-size="6.5" fill="#475569" text-anchor="middle">/logs (dev_attn_*.json)</text>
    </svg>
  `,

  // Figure 3.3: Use Case Diagram
  fig3_3_UseCase: `
    <svg width="680" height="300" viewBox="0 0 680 300" xmlns="http://www.w3.org/2000/svg" style="max-width:100%; height:auto;">
      <defs>
        <filter id="actorShadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="1" stdDeviation="1.5" flood-color="#000" flood-opacity="0.15"/>
        </filter>
      </defs>
      <rect x="120" y="10" width="440" height="280" rx="10" fill="#f8fafc" stroke="#64748b" stroke-width="1.5" stroke-dasharray="4 2"/>
      <text x="340" y="28" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="#0f172a" text-anchor="middle">AICTE IDEA LAB SYSTEM BOUNDARY</text>

      <!-- ACTOR 1: Student (Left Top) -->
      <g transform="translate(45, 45)">
        <circle cx="20" cy="15" r="10" fill="#eff6ff" stroke="#1e3a8a" stroke-width="1.5"/>
        <line x1="20" y1="25" x2="20" y2="50" stroke="#1e3a8a" stroke-width="1.5"/>
        <line x1="5" y1="35" x2="35" y2="35" stroke="#1e3a8a" stroke-width="1.5"/>
        <line x1="20" y1="50" x2="5" y2="70" stroke="#1e3a8a" stroke-width="1.5"/>
        <line x1="20" y1="50" x2="35" y2="70" stroke="#1e3a8a" stroke-width="1.5"/>
        <text x="20" y="85" font-family="Arial, sans-serif" font-size="8.5" font-weight="bold" fill="#1e3a8a" text-anchor="middle">Student</text>
      </g>

      <!-- ACTOR 2: School Outreach (Left Bottom) -->
      <g transform="translate(45, 175)">
        <circle cx="20" cy="15" r="10" fill="#fef2f2" stroke="#dc2626" stroke-width="1.5"/>
        <line x1="20" y1="25" x2="20" y2="50" stroke="#dc2626" stroke-width="1.5"/>
        <line x1="5" y1="35" x2="35" y2="35" stroke="#dc2626" stroke-width="1.5"/>
        <line x1="20" y1="50" x2="5" y2="70" stroke="#dc2626" stroke-width="1.5"/>
        <line x1="20" y1="50" x2="35" y2="70" stroke="#dc2626" stroke-width="1.5"/>
        <text x="20" y="85" font-family="Arial, sans-serif" font-size="8.5" font-weight="bold" fill="#dc2626" text-anchor="middle">School Coord.</text>
      </g>

      <!-- ACTOR 3: Administrator (Right Top) -->
      <g transform="translate(595, 45)">
        <circle cx="20" cy="15" r="10" fill="#f0fdf4" stroke="#15803d" stroke-width="1.5"/>
        <line x1="20" y1="25" x2="20" y2="50" stroke="#15803d" stroke-width="1.5"/>
        <line x1="5" y1="35" x2="35" y2="35" stroke="#15803d" stroke-width="1.5"/>
        <line x1="20" y1="50" x2="5" y2="70" stroke="#15803d" stroke-width="1.5"/>
        <line x1="20" y1="50" x2="35" y2="70" stroke="#15803d" stroke-width="1.5"/>
        <text x="20" y="85" font-family="Arial, sans-serif" font-size="8.5" font-weight="bold" fill="#15803d" text-anchor="middle">Admin</text>
      </g>

      <!-- ACTOR 4: Reviewer/Mentor (Right Bottom) -->
      <g transform="translate(595, 175)">
        <circle cx="20" cy="15" r="10" fill="#faf5ff" stroke="#7e22ce" stroke-width="1.5"/>
        <line x1="20" y1="25" x2="20" y2="50" stroke="#7e22ce" stroke-width="1.5"/>
        <line x1="5" y1="35" x2="35" y2="35" stroke="#7e22ce" stroke-width="1.5"/>
        <line x1="20" y1="50" x2="5" y2="70" stroke="#7e22ce" stroke-width="1.5"/>
        <line x1="20" y1="50" x2="35" y2="70" stroke="#7e22ce" stroke-width="1.5"/>
        <text x="20" y="85" font-family="Arial, sans-serif" font-size="8.5" font-weight="bold" fill="#7e22ce" text-anchor="middle">Faculty Reviewer</text>
      </g>

      <!-- USE CASES (ELLIPSES) -->
      <!-- UC1: Biometric Login -->
      <ellipse cx="230" cy="55" rx="75" ry="18" fill="#ffffff" stroke="#2563eb" stroke-width="1.2"/>
      <text x="230" y="58" font-family="Arial, sans-serif" font-size="7.5" fill="#1e293b" text-anchor="middle">UC1: Biometric / PWD Login</text>

      <!-- UC2: Mark Attendance -->
      <ellipse cx="230" cy="100" rx="80" ry="18" fill="#ffffff" stroke="#2563eb" stroke-width="1.2"/>
      <text x="230" y="103" font-family="Arial, sans-serif" font-size="7.5" fill="#1e293b" text-anchor="middle">UC2: Mark Attendance & Fingerprint</text>

      <!-- UC3: Request Lab Resource -->
      <ellipse cx="230" cy="145" rx="78" ry="18" fill="#ffffff" stroke="#2563eb" stroke-width="1.2"/>
      <text x="230" y="148" font-family="Arial, sans-serif" font-size="7.5" fill="#1e293b" text-anchor="middle">UC3: Reserve 3D/CNC/Drone Slot</text>

      <!-- UC4: Register for Events -->
      <ellipse cx="230" cy="190" rx="75" ry="18" fill="#ffffff" stroke="#2563eb" stroke-width="1.2"/>
      <text x="230" y="193" font-family="Arial, sans-serif" font-size="7.5" fill="#1e293b" text-anchor="middle">UC4: Register Event Via Token</text>

      <!-- UC5: Download Certificate -->
      <ellipse cx="230" cy="235" rx="75" ry="18" fill="#ffffff" stroke="#2563eb" stroke-width="1.2"/>
      <text x="230" y="238" font-family="Arial, sans-serif" font-size="7.5" fill="#1e293b" text-anchor="middle">UC5: Download QR Certificate</text>

      <!-- UC6: Create & Manage Events -->
      <ellipse cx="440" cy="55" rx="75" ry="18" fill="#ffffff" stroke="#15803d" stroke-width="1.2"/>
      <text x="440" y="58" font-family="Arial, sans-serif" font-size="7.5" fill="#1e293b" text-anchor="middle">UC6: Create & Publish Events</text>

      <!-- UC7: Anti-Proxy Logs & Audit -->
      <ellipse cx="440" cy="100" rx="78" ry="18" fill="#ffffff" stroke="#15803d" stroke-width="1.2"/>
      <text x="440" y="103" font-family="Arial, sans-serif" font-size="7.5" fill="#1e293b" text-anchor="middle">UC7: Audit Attendance & Exports</text>

      <!-- UC8: Approve Lab & Project -->
      <ellipse cx="440" cy="145" rx="78" ry="18" fill="#ffffff" stroke="#15803d" stroke-width="1.2"/>
      <text x="440" y="148" font-family="Arial, sans-serif" font-size="7.5" fill="#1e293b" text-anchor="middle">UC8: Review Projects & Scores</text>

      <!-- UC9: Dispatch Email Invitations -->
      <ellipse cx="440" cy="190" rx="75" ry="18" fill="#ffffff" stroke="#15803d" stroke-width="1.2"/>
      <text x="440" y="193" font-family="Arial, sans-serif" font-size="7.5" fill="#1e293b" text-anchor="middle">UC9: Batch Email Invites (SMTP)</text>

      <!-- UC10: Award Skill Points -->
      <ellipse cx="440" cy="235" rx="75" ry="18" fill="#ffffff" stroke="#15803d" stroke-width="1.2"/>
      <text x="440" y="238" font-family="Arial, sans-serif" font-size="7.5" fill="#1e293b" text-anchor="middle">UC10: Allocate Skill Points</text>

      <!-- Relationship lines -->
      <line x1="85" y1="80" x2="155" y2="55" stroke="#94a3b8" stroke-width="1.2"/>
      <line x1="85" y1="80" x2="150" y2="100" stroke="#94a3b8" stroke-width="1.2"/>
      <line x1="85" y1="80" x2="152" y2="145" stroke="#94a3b8" stroke-width="1.2"/>
      <line x1="85" y1="80" x2="155" y2="190" stroke="#94a3b8" stroke-width="1.2"/>
      <line x1="85" y1="80" x2="155" y2="235" stroke="#94a3b8" stroke-width="1.2"/>

      <line x1="85" y1="210" x2="155" y2="190" stroke="#dc2626" stroke-width="1.2"/>
      <line x1="85" y1="210" x2="150" y2="100" stroke="#dc2626" stroke-width="1.2"/>

      <line x1="595" y1="80" x2="515" y2="55" stroke="#15803d" stroke-width="1.2"/>
      <line x1="595" y1="80" x2="518" y2="100" stroke="#15803d" stroke-width="1.2"/>
      <line x1="595" y1="80" x2="518" y2="145" stroke="#15803d" stroke-width="1.2"/>
      <line x1="595" y1="80" x2="515" y2="190" stroke="#15803d" stroke-width="1.2"/>
      <line x1="595" y1="80" x2="515" y2="235" stroke="#15803d" stroke-width="1.2"/>

      <line x1="595" y1="210" x2="518" y2="145" stroke="#7e22ce" stroke-width="1.2"/>
    </svg>
  `,

  // Figure 3.4: Data Flow Diagram (Level 0 Context Level)
  fig3_4_DFD0: `
    <svg width="680" height="230" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" style="max-width:100%; height:auto;">
      <defs>
        <marker id="dfdArrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#0f172a"/>
        </marker>
      </defs>
      <!-- Central Process 0.0 -->
      <circle cx="340" cy="115" r="55" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2"/>
      <text x="340" y="105" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#1e3a8a" text-anchor="middle">0.0</text>
      <text x="340" y="117" font-family="Arial, sans-serif" font-size="8.5" font-weight="bold" fill="#0f172a" text-anchor="middle">AICTE IDEA LAB</text>
      <text x="340" y="128" font-family="Arial, sans-serif" font-size="7.5" fill="#475569" text-anchor="middle">MANAGEMENT</text>
      <text x="340" y="138" font-family="Arial, sans-serif" font-size="7.5" fill="#475569" text-anchor="middle">SYSTEM</text>

      <!-- Entity 1: Student (Left) -->
      <rect x="25" y="80" width="105" height="70" rx="4" fill="#ffffff" stroke="#3b82f6" stroke-width="1.8"/>
      <text x="77" y="105" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#1e3a8a" text-anchor="middle">STUDENT /</text>
      <text x="77" y="118" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#1e3a8a" text-anchor="middle">PARTICIPANT</text>
      <text x="77" y="132" font-family="Arial, sans-serif" font-size="7" fill="#64748b" text-anchor="middle">(Institutional / School)</text>

      <!-- Entity 2: Administrator (Right) -->
      <rect x="550" y="80" width="105" height="70" rx="4" fill="#ffffff" stroke="#10b981" stroke-width="1.8"/>
      <text x="602" y="108" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#065f46" text-anchor="middle">LAB</text>
      <text x="602" y="121" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#065f46" text-anchor="middle">ADMINISTRATOR</text>
      <text x="602" y="135" font-family="Arial, sans-serif" font-size="7" fill="#64748b" text-anchor="middle">(Faculty Coordinator)</text>

      <!-- Entity 3: Mail Server (Top) -->
      <rect x="275" y="12" width="130" height="40" rx="4" fill="#ffffff" stroke="#f59e0b" stroke-width="1.5"/>
      <text x="340" y="28" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#b45309" text-anchor="middle">SMTP MAIL SERVER</text>
      <text x="340" y="40" font-family="Arial, sans-serif" font-size="7" fill="#64748b" text-anchor="middle">(PHPMailer Service)</text>

      <!-- Entity 4: Database Store (Bottom) -->
      <rect x="260" y="185" width="160" height="38" rx="4" fill="#ffffff" stroke="#6366f1" stroke-width="1.5"/>
      <text x="340" y="200" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#4338ca" text-anchor="middle">MARIADB / MYSQL DATABASE</text>
      <text x="340" y="212" font-family="Arial, sans-serif" font-size="7" fill="#64748b" text-anchor="middle">(18+ Relational Schema Tables)</text>

      <!-- Flows Left <-> Center -->
      <path d="M 130 100 L 285 100" stroke="#0f172a" stroke-width="1.2" marker-end="url(#dfdArrow)"/>
      <text x="207" y="94" font-family="Arial, sans-serif" font-size="7" fill="#1e293b" text-anchor="middle">VH No, Email, Device Telemetry</text>

      <path d="M 285 130 L 130 130" stroke="#0f172a" stroke-width="1.2" marker-end="url(#dfdArrow)"/>
      <text x="207" y="142" font-family="Arial, sans-serif" font-size="7" fill="#1e293b" text-anchor="middle">Status, Certificates, QR Codes</text>

      <!-- Flows Right <-> Center -->
      <path d="M 550 100 L 395 100" stroke="#0f172a" stroke-width="1.2" marker-end="url(#dfdArrow)"/>
      <text x="472" y="94" font-family="Arial, sans-serif" font-size="7" fill="#1e293b" text-anchor="middle">Event Details, Lab Approvals</text>

      <path d="M 395 130 L 550 130" stroke="#0f172a" stroke-width="1.2" marker-end="url(#dfdArrow)"/>
      <text x="472" y="142" font-family="Arial, sans-serif" font-size="7" fill="#1e293b" text-anchor="middle">Audit Logs, Excel Reports, Telemetry</text>

      <!-- Flow Top <-> Center -->
      <path d="M 340 60 L 340 52" stroke="#0f172a" stroke-width="1.2" marker-end="url(#dfdArrow)"/>
      <text x="375" y="58" font-family="Arial, sans-serif" font-size="6.5" fill="#b45309">Batch Email Queue</text>

      <!-- Flow Bottom <-> Center -->
      <path d="M 330 170 L 330 185" stroke="#0f172a" stroke-width="1.2" marker-end="url(#dfdArrow)"/>
      <path d="M 350 185 L 350 170" stroke="#0f172a" stroke-width="1.2" marker-end="url(#dfdArrow)"/>
    </svg>
  `,

  // Figure 3.5.1: Entity-Relationship Diagram (ERD)
  fig3_5_ERD: `
    <svg width="680" height="300" viewBox="0 0 680 300" xmlns="http://www.w3.org/2000/svg" style="max-width:100%; height:auto;">
      <defs>
        <marker id="erdArrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#64748b"/>
        </marker>
      </defs>

      <!-- Table 1: studentsil -->
      <g transform="translate(20, 20)">
        <rect x="0" y="0" width="135" height="115" rx="3" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.2"/>
        <rect x="0" y="0" width="135" height="18" rx="3" fill="#1e3a8a"/>
        <text x="67" y="13" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#ffffff" text-anchor="middle">studentsil</text>
        <text x="6" y="30" font-family="Courier, monospace" font-size="7" font-weight="bold" fill="#dc2626">PK id (bigint)</text>
        <text x="6" y="42" font-family="Courier, monospace" font-size="7" fill="#1e293b">vh_number (varchar)</text>
        <text x="6" y="54" font-family="Courier, monospace" font-size="7" fill="#1e293b">name (varchar)</text>
        <text x="6" y="66" font-family="Courier, monospace" font-size="7" fill="#1e293b">email (varchar)</text>
        <text x="6" y="78" font-family="Courier, monospace" font-size="7" fill="#2563eb">FK dept_id (int)</text>
        <text x="6" y="90" font-family="Courier, monospace" font-size="7" fill="#2563eb">FK acad_year_id (int)</text>
        <text x="6" y="102" font-family="Courier, monospace" font-size="7" fill="#1e293b">password (varchar)</text>
      </g>

      <!-- Table 2: eventsil -->
      <g transform="translate(260, 20)">
        <rect x="0" y="0" width="145" height="115" rx="3" fill="#ffffff" stroke="#059669" stroke-width="1.2"/>
        <rect x="0" y="0" width="145" height="18" rx="3" fill="#059669"/>
        <text x="72" y="13" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#ffffff" text-anchor="middle">eventsil</text>
        <text x="6" y="30" font-family="Courier, monospace" font-size="7" font-weight="bold" fill="#dc2626">PK id (int)</text>
        <text x="6" y="42" font-family="Courier, monospace" font-size="7" fill="#1e293b">event_number (varchar)</text>
        <text x="6" y="54" font-family="Courier, monospace" font-size="7" fill="#1e293b">event_name (varchar)</text>
        <text x="6" y="66" font-family="Courier, monospace" font-size="7" fill="#1e293b">start_date, end_date</text>
        <text x="6" y="78" font-family="Courier, monospace" font-size="7" fill="#1e293b">brochure_path (str)</text>
        <text x="6" y="90" font-family="Courier, monospace" font-size="7" fill="#1e293b">status (enum)</text>
        <text x="6" y="102" font-family="Courier, monospace" font-size="7" fill="#2563eb">FK created_by (int)</text>
      </g>

      <!-- Table 3: attendanceil -->
      <g transform="translate(140, 170)">
        <rect x="0" y="0" width="145" height="115" rx="3" fill="#ffffff" stroke="#b45309" stroke-width="1.2"/>
        <rect x="0" y="0" width="145" height="18" rx="3" fill="#b45309"/>
        <text x="72" y="13" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#ffffff" text-anchor="middle">attendanceil</text>
        <text x="6" y="30" font-family="Courier, monospace" font-size="7" font-weight="bold" fill="#dc2626">PK id (int)</text>
        <text x="6" y="42" font-family="Courier, monospace" font-size="7" fill="#2563eb">FK event_id (int)</text>
        <text x="6" y="54" font-family="Courier, monospace" font-size="7" fill="#2563eb">FK student_id (bigint)</text>
        <text x="6" y="66" font-family="Courier, monospace" font-size="7" fill="#1e293b">session_date (date)</text>
        <text x="6" y="78" font-family="Courier, monospace" font-size="7" fill="#1e293b">session_type (FN/AN)</text>
        <text x="6" y="90" font-family="Courier, monospace" font-size="7" fill="#1e293b">status (Present/Absent)</text>
        <text x="6" y="102" font-family="Courier, monospace" font-size="7" fill="#1e293b">marked_at (timestamp)</text>
      </g>

      <!-- Table 4: registrationsil -->
      <g transform="translate(340, 170)">
        <rect x="0" y="0" width="145" height="115" rx="3" fill="#ffffff" stroke="#6366f1" stroke-width="1.2"/>
        <rect x="0" y="0" width="145" height="18" rx="3" fill="#6366f1"/>
        <text x="72" y="13" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#ffffff" text-anchor="middle">registrationsil</text>
        <text x="6" y="30" font-family="Courier, monospace" font-size="7" font-weight="bold" fill="#dc2626">PK id (int)</text>
        <text x="6" y="42" font-family="Courier, monospace" font-size="7" fill="#2563eb">FK event_id (int)</text>
        <text x="6" y="54" font-family="Courier, monospace" font-size="7" fill="#2563eb">FK student_id (bigint)</text>
        <text x="6" y="66" font-family="Courier, monospace" font-size="7" fill="#1e293b">token_hash (varchar)</text>
        <text x="6" y="78" font-family="Courier, monospace" font-size="7" fill="#1e293b">status (Approved/Pend)</text>
        <text x="6" y="90" font-family="Courier, monospace" font-size="7" fill="#1e293b">registered_at (time)</text>
        <text x="6" y="102" font-family="Courier, monospace" font-size="7" fill="#1e293b">attendance_eligible</text>
      </g>

      <!-- Table 5: student_biometric_credentials -->
      <g transform="translate(520, 20)">
        <rect x="0" y="0" width="145" height="105" rx="3" fill="#ffffff" stroke="#7e22ce" stroke-width="1.2"/>
        <rect x="0" y="0" width="145" height="18" rx="3" fill="#7e22ce"/>
        <text x="72" y="13" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#ffffff" text-anchor="middle">student_biometric_cred</text>
        <text x="6" y="30" font-family="Courier, monospace" font-size="7" font-weight="bold" fill="#dc2626">PK id (int)</text>
        <text x="6" y="42" font-family="Courier, monospace" font-size="7" fill="#2563eb">FK student_id (bigint)</text>
        <text x="6" y="54" font-family="Courier, monospace" font-size="7" fill="#1e293b">credential_id (text)</text>
        <text x="6" y="66" font-family="Courier, monospace" font-size="7" fill="#1e293b">public_key (text)</text>
        <text x="6" y="78" font-family="Courier, monospace" font-size="7" fill="#1e293b">sign_count (int)</text>
        <text x="6" y="90" font-family="Courier, monospace" font-size="7" fill="#1e293b">created_at (timestamp)</text>
      </g>

      <!-- Relationships -->
      <!-- studentsil -> attendanceil -->
      <path d="M 85 135 L 85 220 L 140 220" fill="none" stroke="#64748b" stroke-width="1.2" marker-end="url(#erdArrow)"/>
      <text x="90" y="180" font-family="Arial, sans-serif" font-size="7" fill="#475569">1:N</text>

      <!-- eventsil -> attendanceil -->
      <path d="M 285 135 L 285 150 L 212 150 L 212 170" fill="none" stroke="#64748b" stroke-width="1.2" marker-end="url(#erdArrow)"/>
      <text x="250" y="145" font-family="Arial, sans-serif" font-size="7" fill="#475569">1:N</text>

      <!-- eventsil -> registrationsil -->
      <path d="M 370 135 L 370 170" fill="none" stroke="#64748b" stroke-width="1.2" marker-end="url(#erdArrow)"/>
      <text x="375" y="152" font-family="Arial, sans-serif" font-size="7" fill="#475569">1:N</text>

      <!-- studentsil -> student_biometric_credentials -->
      <path d="M 155 45 L 260 45 L 520 45" fill="none" stroke="#64748b" stroke-width="1.2" stroke-dasharray="3 2" marker-end="url(#erdArrow)"/>
      <text x="450" y="40" font-family="Arial, sans-serif" font-size="7" fill="#475569">1:1 (Unique)</text>
    </svg>
  `,

  // Figure 3.5: Attendance Marking Sequence Diagram
  fig3_5_Sequence: `
    <svg width="680" height="270" viewBox="0 0 680 270" xmlns="http://www.w3.org/2000/svg" style="max-width:100%; height:auto;">
      <defs>
        <marker id="seqArrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#1e3a8a"/>
        </marker>
        <marker id="retArrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#059669"/>
        </marker>
      </defs>

      <!-- Lifeline Boxes -->
      <!-- 1: Student Client Browser -->
      <rect x="20" y="10" width="110" height="28" rx="4" fill="#eff6ff" stroke="#3b82f6" stroke-width="1.2"/>
      <text x="75" y="27" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#1e3a8a" text-anchor="middle">Student Browser</text>
      <line x1="75" y1="38" x2="75" y2="255" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 3"/>

      <!-- 2: API Gateway / mark.php -->
      <rect x="180" y="10" width="120" height="28" rx="4" fill="#f0fdf4" stroke="#10b981" stroke-width="1.2"/>
      <text x="240" y="27" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#065f46" text-anchor="middle">POST /attendance/mark</text>
      <line x1="240" y1="38" x2="240" y2="255" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 3"/>

      <!-- 3: Anti-Proxy Device Cache -->
      <rect x="350" y="10" width="130" height="28" rx="4" fill="#fffbeb" stroke="#f59e0b" stroke-width="1.2"/>
      <text x="415" y="27" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#b45309" text-anchor="middle">Anti-Proxy Cache</text>
      <line x1="415" y1="38" x2="415" y2="255" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 3"/>

      <!-- 4: MariaDB Database -->
      <rect x="530" y="10" width="120" height="28" rx="4" fill="#eef2ff" stroke="#6366f1" stroke-width="1.2"/>
      <text x="590" y="27" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#4338ca" text-anchor="middle">MariaDB (InnoDB)</text>
      <line x1="590" y1="38" x2="590" y2="255" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 3"/>

      <!-- Step 1: Submit Form + Client Fingerprint -->
      <line x1="75" y1="58" x2="240" y2="58" stroke="#1e3a8a" stroke-width="1.2" marker-end="url(#seqArrow)"/>
      <text x="157" y="52" font-family="Arial, sans-serif" font-size="7" fill="#1e293b" text-anchor="middle">1. POST {roll_num, email, event_id, UA, IP}</text>

      <!-- Step 2: Query Student Record -->
      <line x1="240" y1="78" x2="590" y2="78" stroke="#1e3a8a" stroke-width="1.2" marker-end="url(#seqArrow)"/>
      <text x="415" y="73" font-family="Arial, sans-serif" font-size="7" fill="#1e293b" text-anchor="middle">2. SELECT id FROM studentsil WHERE vh_num & email</text>

      <!-- Step 3: Student Record Returned -->
      <line x1="590" y1="96" x2="240" y2="96" stroke="#059669" stroke-width="1.2" stroke-dasharray="2 2" marker-end="url(#retArrow)"/>
      <text x="415" y="91" font-family="Arial, sans-serif" font-size="7" fill="#065f46" text-anchor="middle">3. Return student_id = 452</text>

      <!-- Step 4: Verify Device Signature -->
      <line x1="240" y1="116" x2="415" y2="116" stroke="#1e3a8a" stroke-width="1.2" marker-end="url(#seqArrow)"/>
      <text x="327" y="111" font-family="Arial, sans-serif" font-size="7" fill="#1e293b" text-anchor="middle">4. Check dev_attn_{hash}.json for collision</text>

      <!-- Step 5: Anti-Proxy Passed -->
      <line x1="415" y1="134" x2="240" y2="134" stroke="#059669" stroke-width="1.2" stroke-dasharray="2 2" marker-end="url(#retArrow)"/>
      <text x="327" y="129" font-family="Arial, sans-serif" font-size="7" fill="#065f46" text-anchor="middle">5. Cache OK (no duplicate student < 1 hr)</text>

      <!-- Step 6: Verify Registration Status -->
      <line x1="240" y1="154" x2="590" y2="154" stroke="#1e3a8a" stroke-width="1.2" marker-end="url(#seqArrow)"/>
      <text x="415" y="149" font-family="Arial, sans-serif" font-size="7" fill="#1e293b" text-anchor="middle">6. SELECT status FROM registrationsil</text>

      <!-- Step 7: Approved Status Returned -->
      <line x1="590" y1="172" x2="240" y2="172" stroke="#059669" stroke-width="1.2" stroke-dasharray="2 2" marker-end="url(#retArrow)"/>
      <text x="415" y="167" font-family="Arial, sans-serif" font-size="7" fill="#065f46" text-anchor="middle">7. Status = 'Approved'</text>

      <!-- Step 8: Insert / Update Attendance -->
      <line x1="240" y1="192" x2="590" y2="192" stroke="#1e3a8a" stroke-width="1.2" marker-end="url(#seqArrow)"/>
      <text x="415" y="187" font-family="Arial, sans-serif" font-size="7" fill="#1e293b" text-anchor="middle">8. INSERT INTO attendanceil ... ON DUPLICATE KEY UPDATE</text>

      <!-- Step 9: Save Lock in Cache -->
      <line x1="240" y1="212" x2="415" y2="212" stroke="#1e3a8a" stroke-width="1.2" marker-end="url(#seqArrow)"/>
      <text x="327" y="207" font-family="Arial, sans-serif" font-size="7" fill="#1e293b" text-anchor="middle">9. Write {student_id, timestamp} to cache file</text>

      <!-- Step 10: Success Response -->
      <line x1="240" y1="235" x2="75" y2="235" stroke="#059669" stroke-width="1.4" stroke-dasharray="2 2" marker-end="url(#retArrow)"/>
      <text x="157" y="230" font-family="Arial, sans-serif" font-size="7" font-weight="bold" fill="#065f46" text-anchor="middle">10. 200 OK {"status":"success","message":"Marked Present"}</text>
    </svg>
  `,

  // Figure 3.6.1: Sample UI Layout – Login Page
  fig3_6_1_LoginUI: `
    <svg width="680" height="230" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" style="max-width:100%; height:auto;">
      <!-- Browser Window Frame -->
      <rect x="10" y="5" width="660" height="218" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
      <rect x="10" y="5" width="660" height="20" rx="6" fill="#e2e8f0"/>
      <circle cx="22" cy="15" r="4" fill="#ef4444"/>
      <circle cx="34" cy="15" r="4" fill="#f59e0b"/>
      <circle cx="46" cy="15" r="4" fill="#10b981"/>
      <rect x="120" y="9" width="440" height="12" rx="3" fill="#ffffff" stroke="#cbd5e1"/>
      <text x="340" y="18" font-family="Arial, sans-serif" font-size="6.5" fill="#64748b" text-anchor="middle">https://idealab.veltech.edu.in/login</text>

      <!-- Left Hero Banner: Vel Tech AICTE IDEA Lab -->
      <rect x="25" y="32" width="280" height="180" rx="4" fill="#1e3a8a"/>
      <text x="165" y="58" font-family="Arial, sans-serif" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">AICTE IDEA LAB</text>
      <text x="165" y="72" font-family="Arial, sans-serif" font-size="7.5" fill="#93c5fd" text-anchor="middle">Vel Tech R&D Institute of Science & Technology</text>
      <line x1="55" y1="80" x2="275" y2="80" stroke="#3b82f6" stroke-width="1"/>
      <text x="165" y="100" font-family="Arial, sans-serif" font-size="8" fill="#e0e7ff" text-anchor="middle">★ Hands-On STEM Innovation Hub</text>
      <text x="165" y="118" font-family="Arial, sans-serif" font-size="7.5" fill="#e0e7ff" text-anchor="middle">Additive Lab • Drone Lab • AR/VR • AI & IoT</text>
      <text x="165" y="134" font-family="Arial, sans-serif" font-size="7.5" fill="#e0e7ff" text-anchor="middle">Advanced CNC • Rapid Prototyping</text>
      <rect x="55" y="152" width="220" height="26" rx="4" fill="#2563eb"/>
      <text x="165" y="168" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#ffffff" text-anchor="middle">WebAuthn Biometric Supported</text>

      <!-- Right Login Card -->
      <rect x="330" y="32" width="320" height="180" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
      <!-- Role Tabs -->
      <rect x="340" y="42" width="70" height="18" rx="3" fill="#1e3a8a"/>
      <text x="375" y="54" font-family="Arial, sans-serif" font-size="7" font-weight="bold" fill="#ffffff" text-anchor="middle">Student</text>
      <rect x="415" y="42" width="70" height="18" rx="3" fill="#f1f5f9"/>
      <text x="450" y="54" font-family="Arial, sans-serif" font-size="7" fill="#64748b" text-anchor="middle">Faculty</text>
      <rect x="490" y="42" width="70" height="18" rx="3" fill="#f1f5f9"/>
      <text x="525" y="54" font-family="Arial, sans-serif" font-size="7" fill="#64748b" text-anchor="middle">School</text>
      <rect x="565" y="42" width="70" height="18" rx="3" fill="#f1f5f9"/>
      <text x="600" y="54" font-family="Arial, sans-serif" font-size="7" fill="#64748b" text-anchor="middle">Admin</text>

      <!-- Inputs -->
      <text x="342" y="76" font-family="Arial, sans-serif" font-size="7" font-weight="bold" fill="#334155">Roll Number / VH Number:</text>
      <rect x="342" y="81" width="295" height="20" rx="3" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="350" y="94" font-family="Arial, sans-serif" font-size="7" fill="#94a3b8">e.g. 13872 / VTU13872</text>

      <text x="342" y="114" font-family="Arial, sans-serif" font-size="7" font-weight="bold" fill="#334155">Password / PIN:</text>
      <rect x="342" y="119" width="295" height="20" rx="3" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="350" y="132" font-family="Arial, sans-serif" font-size="7" fill="#94a3b8">••••••••••••</text>

      <!-- Buttons -->
      <rect x="342" y="148" width="140" height="24" rx="3" fill="#1e3a8a"/>
      <text x="412" y="163" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#ffffff" text-anchor="middle">Sign In</text>

      <rect x="492" y="148" width="145" height="24" rx="3" fill="#059669"/>
      <text x="564" y="163" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#ffffff" text-anchor="middle">Biometric / TouchID</text>

      <!-- Links -->
      <text x="412" y="194" font-family="Arial, sans-serif" font-size="6.5" fill="#2563eb" text-anchor="middle">Forgot Password?</text>
      <text x="564" y="194" font-family="Arial, sans-serif" font-size="6.5" fill="#2563eb" text-anchor="middle">Create New Account</text>
    </svg>
  `,

  // Figure 3.6.2: Sample UI Layout – Admin Dashboard
  fig3_6_2_AdminUI: `
    <svg width="680" height="240" viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" style="max-width:100%; height:auto;">
      <!-- Frame -->
      <rect x="10" y="5" width="660" height="228" rx="6" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.2"/>
      <rect x="10" y="5" width="660" height="20" rx="6" fill="#1e293b"/>
      <text x="30" y="18" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#ffffff">AICTE IDEA LAB — ADMIN CONTROL CENTER</text>
      <text x="630" y="18" font-family="Arial, sans-serif" font-size="6.5" fill="#94a3b8" text-anchor="end">Admin: janaragul566@gmail.com (ID: 13872)</text>

      <!-- Sidebar -->
      <rect x="10" y="25" width="110" height="208" fill="#1e293b"/>
      <rect x="15" y="35" width="100" height="18" rx="3" fill="#3b82f6"/>
      <text x="25" y="47" font-family="Arial, sans-serif" font-size="7" font-weight="bold" fill="#ffffff">📊 Dashboard</text>
      <text x="25" y="70" font-family="Arial, sans-serif" font-size="7" fill="#cbd5e1">📅 Events Manager</text>
      <text x="25" y="92" font-family="Arial, sans-serif" font-size="7" fill="#cbd5e1">👥 Registrations</text>
      <text x="25" y="114" font-family="Arial, sans-serif" font-size="7" fill="#cbd5e1">📝 Attendance Portal</text>
      <text x="25" y="136" font-family="Arial, sans-serif" font-size="7" fill="#cbd5e1">🔬 Lab Access Bookings</text>
      <text x="25" y="158" font-family="Arial, sans-serif" font-size="7" fill="#cbd5e1">🏆 Certificates & Badges</text>
      <text x="25" y="180" font-family="Arial, sans-serif" font-size="7" fill="#cbd5e1">📈 Analytics & Dumps</text>
      <text x="25" y="202" font-family="Arial, sans-serif" font-size="7" fill="#cbd5e1">⚙️ Settings</text>

      <!-- Main Content Metric Cards -->
      <rect x="130" y="35" width="120" height="48" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
      <text x="140" y="48" font-family="Arial, sans-serif" font-size="7" fill="#64748b">Total Registered</text>
      <text x="140" y="68" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#1e3a8a">2,840</text>
      <text x="140" y="78" font-family="Arial, sans-serif" font-size="6" fill="#16a34a">↑ +14% this month</text>

      <rect x="260" y="35" width="120" height="48" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
      <text x="270" y="48" font-family="Arial, sans-serif" font-size="7" fill="#64748b">Live Workshops</text>
      <text x="270" y="68" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#059669">6 Active</text>
      <text x="270" y="78" font-family="Arial, sans-serif" font-size="6" fill="#059669">450 participants enrolled</text>

      <rect x="390" y="35" width="120" height="48" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
      <text x="400" y="48" font-family="Arial, sans-serif" font-size="7" fill="#64748b">Attendance Rate</text>
      <text x="400" y="68" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#7c3aed">96.8%</text>
      <text x="400" y="78" font-family="Arial, sans-serif" font-size="6" fill="#16a34a">Anti-Proxy Active</text>

      <rect x="520" y="35" width="140" height="48" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
      <text x="530" y="48" font-family="Arial, sans-serif" font-size="7" fill="#64748b">Lab Equipment Load</text>
      <text x="530" y="68" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#ea580c">84% Utilized</text>
      <text x="530" y="78" font-family="Arial, sans-serif" font-size="6" fill="#ea580c">3D Printer / CNC peak</text>

      <!-- Table Section -->
      <rect x="130" y="93" width="530" height="130" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
      <rect x="130" y="93" width="530" height="18" fill="#f8fafc"/>
      <text x="140" y="105" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#334155">Recent Event Attendance Sessions</text>

      <!-- Table Rows -->
      <text x="140" y="123" font-family="Arial, sans-serif" font-size="6.8" font-weight="bold" fill="#64748b">EVENT ID</text>
      <text x="210" y="123" font-family="Arial, sans-serif" font-size="6.8" font-weight="bold" fill="#64748b">EVENT NAME</text>
      <text x="370" y="123" font-family="Arial, sans-serif" font-size="6.8" font-weight="bold" fill="#64748b">DATE</text>
      <text x="430" y="123" font-family="Arial, sans-serif" font-size="6.8" font-weight="bold" fill="#64748b">SESSION</text>
      <text x="490" y="123" font-family="Arial, sans-serif" font-size="6.8" font-weight="bold" fill="#64748b">MARKED</text>
      <text x="560" y="123" font-family="Arial, sans-serif" font-size="6.8" font-weight="bold" fill="#64748b">ACTION</text>
      <line x1="130" y1="128" x2="660" y2="128" stroke="#e2e8f0"/>

      <text x="140" y="142" font-family="Arial, sans-serif" font-size="6.8" fill="#1e3a8a">EVT-2026-08</text>
      <text x="210" y="142" font-family="Arial, sans-serif" font-size="6.8" fill="#1e293b">Additive Mfg & 3D Printing Bootcamp</text>
      <text x="370" y="142" font-family="Arial, sans-serif" font-size="6.8" fill="#1e293b">26-10-2026</text>
      <text x="430" y="142" font-family="Arial, sans-serif" font-size="6.8" fill="#059669">FN (Morning)</text>
      <text x="490" y="142" font-family="Arial, sans-serif" font-size="6.8" fill="#1e3a8a">148 / 150</text>
      <rect x="560" y="133" width="55" height="13" rx="2" fill="#2563eb"/>
      <text x="587" y="142" font-family="Arial, sans-serif" font-size="6" font-weight="bold" fill="#ffffff" text-anchor="middle">View Log</text>

      <text x="140" y="162" font-family="Arial, sans-serif" font-size="6.8" fill="#1e3a8a">EVT-2026-09</text>
      <text x="210" y="162" font-family="Arial, sans-serif" font-size="6.8" fill="#1e293b">Drone Assembly & Flight Dynamics</text>
      <text x="370" y="162" font-family="Arial, sans-serif" font-size="6.8" fill="#1e293b">26-10-2026</text>
      <text x="430" y="162" font-family="Arial, sans-serif" font-size="6.8" fill="#059669">FN (Morning)</text>
      <text x="490" y="162" font-family="Arial, sans-serif" font-size="6.8" fill="#1e3a8a">88 / 90</text>
      <rect x="560" y="153" width="55" height="13" rx="2" fill="#2563eb"/>
      <text x="587" y="162" font-family="Arial, sans-serif" font-size="6" font-weight="bold" fill="#ffffff" text-anchor="middle">View Log</text>

      <text x="140" y="182" font-family="Arial, sans-serif" font-size="6.8" fill="#1e3a8a">EVT-2026-10</text>
      <text x="210" y="182" font-family="Arial, sans-serif" font-size="6.8" fill="#1e293b">Edge AI & Jetson Nano Prototyping</text>
      <text x="370" y="182" font-family="Arial, sans-serif" font-size="6.8" fill="#1e293b">25-10-2026</text>
      <text x="430" y="182" font-family="Arial, sans-serif" font-size="6.8" fill="#b45309">AN (Afternoon)</text>
      <text x="490" y="182" font-family="Arial, sans-serif" font-size="6.8" fill="#1e3a8a">118 / 120</text>
      <rect x="560" y="173" width="55" height="13" rx="2" fill="#2563eb"/>
      <text x="587" y="182" font-family="Arial, sans-serif" font-size="6" font-weight="bold" fill="#ffffff" text-anchor="middle">View Log</text>
    </svg>
  `,

  // Figure 5.3.1: UI Index Page Of Attendance System
  fig5_3_1_AttendanceFormUI: `
    <svg width="680" height="240" viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" style="max-width:100%; height:auto;">
      <rect x="60" y="5" width="560" height="230" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
      <rect x="60" y="5" width="560" height="28" rx="8" fill="#1e3a8a"/>
      <text x="340" y="23" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#ffffff" text-anchor="middle">AICTE IDEA LAB — SMART ATTENDANCE PORTAL</text>

      <!-- Form Inputs -->
      <text x="90" y="54" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#334155">1. Select Live Lab Event:</text>
      <rect x="90" y="60" width="500" height="22" rx="3" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="100" y="74" font-family="Arial, sans-serif" font-size="7.5" fill="#0f172a">EVT-2026-08: Additive Manufacturing & 3D Prototyping Workshop (Session FN)</text>

      <text x="90" y="99" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#334155">2. Student Identification (Roll / VH Number):</text>
      <rect x="90" y="105" width="240" height="22" rx="3" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="100" y="119" font-family="Arial, sans-serif" font-size="7.5" fill="#0f172a">VTU13872</text>

      <text x="350" y="99" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#334155">3. Institutional Email Address:</text>
      <rect x="350" y="105" width="240" height="22" rx="3" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="360" y="119" font-family="Arial, sans-serif" font-size="7.5" fill="#0f172a">janaragul566@gmail.com</text>

      <!-- Anti-Proxy Telemetry Box -->
      <rect x="90" y="137" width="500" height="36" rx="4" fill="#f0fdf4" stroke="#16a34a"/>
      <circle cx="110" cy="155" r="7" fill="#16a34a"/>
      <path d="M 106 155 L 109 158 L 115 152" stroke="#ffffff" stroke-width="1.5" fill="none"/>
      <text x="125" y="150" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#15803d">Anti-Proxy Security Telemetry Verified</text>
      <text x="125" y="162" font-family="Courier, monospace" font-size="6.5" fill="#166534">Device Signature: 8f4a2b9c7e112d... (No prior attendance on this device in past 60 mins)</text>

      <!-- Submit Button -->
      <rect x="220" y="184" width="240" height="28" rx="4" fill="#1e3a8a"/>
      <text x="340" y="202" font-family="Arial, sans-serif" font-size="8.5" font-weight="bold" fill="#ffffff" text-anchor="middle">✓ CONFIRM & MARK ATTENDANCE</text>
      <text x="340" y="224" font-family="Arial, sans-serif" font-size="6" fill="#64748b" text-anchor="middle">Protected by AICTE IDEA Lab Anti-Proxy & SkillEngine Subsystems</text>
    </svg>
  `,

  // Figure 5.3.2: Datasets of Students Picture / Biometric Credentials Enrolment
  fig5_3_2_Datasets: `
    <svg width="680" height="180" viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg" style="max-width:100%; height:auto;">
      <rect x="5" y="5" width="670" height="170" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
      <text x="340" y="22" font-family="Arial, sans-serif" font-size="8.5" font-weight="bold" fill="#1e3a8a" text-anchor="middle">REGISTERED STUDENT BIOMETRIC & PROFILE REPOSITORY (SAMPLES)</text>

      <!-- Student Card 1 -->
      <g transform="translate(25, 35)">
        <rect x="0" y="0" width="145" height="125" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
        <rect x="15" y="12" width="45" height="50" rx="3" fill="#dbeafe" stroke="#3b82f6"/>
        <circle cx="37" cy="30" r="12" fill="#93c5fd"/>
        <path d="M 22 55 Q 37 42 52 55 Z" fill="#93c5fd"/>
        <text x="70" y="25" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#0f172a">Jana Ragul M</text>
        <text x="70" y="37" font-family="Arial, sans-serif" font-size="6.5" fill="#64748b">Roll: VTU13872</text>
        <text x="70" y="49" font-family="Arial, sans-serif" font-size="6.5" fill="#64748b">Dept: CSE (Year 4)</text>
        <rect x="12" y="70" width="120" height="18" rx="2" fill="#f0fdf4" stroke="#16a34a"/>
        <text x="72" y="82" font-family="Arial, sans-serif" font-size="6.5" font-weight="bold" fill="#15803d" text-anchor="middle">FIDO2 Credential: ACTIVE</text>
        <text x="12" y="103" font-family="Courier, monospace" font-size="5.5" fill="#475569">Key ID: cred_7f99a0e1</text>
        <text x="12" y="115" font-family="Arial, sans-serif" font-size="6" fill="#1e3a8a">Skill Points: 850 pts</text>
      </g>

      <!-- Student Card 2 -->
      <g transform="translate(185, 35)">
        <rect x="0" y="0" width="145" height="125" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
        <rect x="15" y="12" width="45" height="50" rx="3" fill="#fce7f3" stroke="#ec4899"/>
        <circle cx="37" cy="30" r="12" fill="#f472b6"/>
        <path d="M 22 55 Q 37 42 52 55 Z" fill="#f472b6"/>
        <text x="70" y="25" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#0f172a">Priya Dharshini</text>
        <text x="70" y="37" font-family="Arial, sans-serif" font-size="6.5" fill="#64748b">Roll: VTU14105</text>
        <text x="70" y="49" font-family="Arial, sans-serif" font-size="6.5" fill="#64748b">Dept: ECE (Year 3)</text>
        <rect x="12" y="70" width="120" height="18" rx="2" fill="#f0fdf4" stroke="#16a34a"/>
        <text x="72" y="82" font-family="Arial, sans-serif" font-size="6.5" font-weight="bold" fill="#15803d" text-anchor="middle">FIDO2 Credential: ACTIVE</text>
        <text x="12" y="103" font-family="Courier, monospace" font-size="5.5" fill="#475569">Key ID: cred_3a12cc94</text>
        <text x="12" y="115" font-family="Arial, sans-serif" font-size="6" fill="#1e3a8a">Skill Points: 620 pts</text>
      </g>

      <!-- Student Card 3 -->
      <g transform="translate(345, 35)">
        <rect x="0" y="0" width="145" height="125" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
        <rect x="15" y="12" width="45" height="50" rx="3" fill="#fef3c7" stroke="#f59e0b"/>
        <circle cx="37" cy="30" r="12" fill="#fbbf24"/>
        <path d="M 22 55 Q 37 42 52 55 Z" fill="#fbbf24"/>
        <text x="70" y="25" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#0f172a">Karthik Raja S</text>
        <text x="70" y="37" font-family="Arial, sans-serif" font-size="6.5" fill="#64748b">Roll: VTU15022</text>
        <text x="70" y="49" font-family="Arial, sans-serif" font-size="6.5" fill="#64748b">Dept: Mech (Year 4)</text>
        <rect x="12" y="70" width="120" height="18" rx="2" fill="#f0fdf4" stroke="#16a34a"/>
        <text x="72" y="82" font-family="Arial, sans-serif" font-size="6.5" font-weight="bold" fill="#15803d" text-anchor="middle">FIDO2 Credential: ACTIVE</text>
        <text x="12" y="103" font-family="Courier, monospace" font-size="5.5" fill="#475569">Key ID: cred_88ef41b2</text>
        <text x="12" y="115" font-family="Arial, sans-serif" font-size="6" fill="#1e3a8a">Skill Points: 910 pts</text>
      </g>

      <!-- Student Card 4 -->
      <g transform="translate(505, 35)">
        <rect x="0" y="0" width="145" height="125" rx="4" fill="#ffffff" stroke="#cbd5e1"/>
        <rect x="15" y="12" width="45" height="50" rx="3" fill="#e0e7ff" stroke="#6366f1"/>
        <circle cx="37" cy="30" r="12" fill="#a5b4fc"/>
        <path d="M 22 55 Q 37 42 52 55 Z" fill="#a5b4fc"/>
        <text x="70" y="25" font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" fill="#0f172a">Divya Sharon</text>
        <text x="70" y="37" font-family="Arial, sans-serif" font-size="6.5" fill="#64748b">Roll: VTU16218</text>
        <text x="70" y="49" font-family="Arial, sans-serif" font-size="6.5" fill="#64748b">Dept: AI & DS (Yr 2)</text>
        <rect x="12" y="70" width="120" height="18" rx="2" fill="#f0fdf4" stroke="#16a34a"/>
        <text x="72" y="82" font-family="Arial, sans-serif" font-size="6.5" font-weight="bold" fill="#15803d" text-anchor="middle">FIDO2 Credential: ACTIVE</text>
        <text x="12" y="103" font-family="Courier, monospace" font-size="5.5" fill="#475569">Key ID: cred_bc1049ea</text>
        <text x="12" y="115" font-family="Arial, sans-serif" font-size="6" fill="#1e3a8a">Skill Points: 480 pts</text>
      </g>
    </svg>
  `,

  // Figure 5.3.3: Sample Face Detection Output / Biometric Credential Verification
  fig5_3_3_FaceOutput: `
    <svg width="680" height="175" viewBox="0 0 680 175" xmlns="http://www.w3.org/2000/svg" style="max-width:100%; height:auto;">
      <rect x="10" y="5" width="660" height="165" rx="6" fill="#0f172a" stroke="#334155" stroke-width="1.2"/>
      
      <!-- Video Frame / Face Mesh -->
      <g transform="translate(30, 20)">
        <rect x="0" y="0" width="180" height="135" rx="4" fill="#1e293b" stroke="#38bdf8"/>
        <!-- Face Silhouette -->
        <circle cx="90" cy="55" r="32" fill="#334155" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="3 2"/>
        <path d="M 60 115 Q 90 85 120 115 Z" fill="#334155" stroke="#38bdf8" stroke-width="1.5"/>
        <!-- Bounding Box -->
        <rect x="45" y="18" width="90" height="100" fill="none" stroke="#22c55e" stroke-width="2"/>
        <!-- Corner brackets -->
        <path d="M 45 30 L 45 18 L 57 18" fill="none" stroke="#22c55e" stroke-width="3"/>
        <path d="M 123 18 L 135 18 L 135 30" fill="none" stroke="#22c55e" stroke-width="3"/>
        <path d="M 45 106 L 45 118 L 57 118" fill="none" stroke="#22c55e" stroke-width="3"/>
        <path d="M 123 118 L 135 118 L 135 106" fill="none" stroke="#22c55e" stroke-width="3"/>
        <!-- Target Center -->
        <circle cx="90" cy="55" r="2" fill="#ef4444"/>
        <text x="90" y="130" font-family="Courier, monospace" font-size="7" fill="#22c55e" text-anchor="middle">FACE LOCKED [99.2%]</text>
      </g>

      <!-- Verification Telemetry Details -->
      <g transform="translate(230, 25)">
        <text x="0" y="15" font-family="Courier, monospace" font-size="8.5" font-weight="bold" fill="#38bdf8">&gt; BIOMETRIC SENSOR VERIFICATION ENGINE</text>
        <text x="0" y="32" font-family="Courier, monospace" font-size="7.5" fill="#f1f5f9">Client Hardware: FIDO2 / Windows Hello / Touch ID Sensor</text>
        <text x="0" y="47" font-family="Courier, monospace" font-size="7.5" fill="#f1f5f9">Cryptographic Challenge: 0x9b4e71dfa299042c13... (SHA-256)</text>
        <text x="0" y="62" font-family="Courier, monospace" font-size="7.5" fill="#f1f5f9">Student Match: Jana Ragul M (ID: VTU13872)</text>
        <text x="0" y="77" font-family="Courier, monospace" font-size="7.5" fill="#f1f5f9">Confidence Metric: 0.992 | Liveness Test: PASSED (Depth + Blink)</text>
        <text x="0" y="92" font-family="Courier, monospace" font-size="7.5" fill="#f1f5f9">Anti-Proxy Exemption: No simultaneous device collision detected</text>
        <rect x="0" y="105" width="260" height="22" rx="3" fill="#16a34a"/>
        <text x="130" y="119" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#ffffff" text-anchor="middle">STATUS: AUTHENTICATION VERIFIED</text>
      </g>

      <!-- Key Fingerprint Visual -->
      <g transform="translate(520, 25)">
        <rect x="0" y="0" width="130" height="125" rx="4" fill="#1e293b" stroke="#475569"/>
        <text x="65" y="18" font-family="Arial, sans-serif" font-size="7" font-weight="bold" fill="#94a3b8" text-anchor="middle">PUBLIC KEY TOKEN</text>
        <rect x="15" y="28" width="100" height="55" rx="2" fill="#0f172a" stroke="#334155"/>
        <text x="20" y="42" font-family="Courier, monospace" font-size="6" fill="#4ade80">MFkwEwYHKoZIzj0C</text>
        <text x="20" y="52" font-family="Courier, monospace" font-size="6" fill="#4ade80">AQYIKoZIzj0DAQcDQ</text>
        <text x="20" y="62" font-family="Courier, monospace" font-size="6" fill="#4ade80">gAE9Q2z6w1l8e04b</text>
        <text x="20" y="72" font-family="Courier, monospace" font-size="6" fill="#4ade80">fL992x1kQ87a==</text>
        <text x="65" y="98" font-family="Arial, sans-serif" font-size="6.5" fill="#38bdf8" text-anchor="middle">ECDSA P-256 Curve</text>
        <text x="65" y="112" font-family="Arial, sans-serif" font-size="6" fill="#94a3b8" text-anchor="middle">Tamper-Proof Assertion</text>
      </g>
    </svg>
  `,

  // Figure 5.3.4: Sample Attendance Log in Excel
  fig5_3_4_ExcelLog: `
    <svg width="680" height="160" viewBox="0 0 680 160" xmlns="http://www.w3.org/2000/svg" style="max-width:100%; height:auto;">
      <!-- Excel Title Bar -->
      <rect x="5" y="5" width="670" height="150" rx="4" fill="#ffffff" stroke="#107c41" stroke-width="1.5"/>
      <rect x="5" y="5" width="670" height="22" rx="4" fill="#107c41"/>
      <text x="20" y="19" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#ffffff">📊 Excel Export: AICTE_IDEA_LAB_ATTENDANCE_LOG_20261026.xlsx</text>

      <!-- Sheet Header row -->
      <rect x="5" y="27" width="670" height="18" fill="#e2e8f0"/>
      <text x="15" y="39" font-family="Arial, sans-serif" font-size="7" font-weight="bold" fill="#334155">A: S.NO</text>
      <text x="55" y="39" font-family="Arial, sans-serif" font-size="7" font-weight="bold" fill="#334155">B: ROLL NO</text>
      <text x="135" y="39" font-family="Arial, sans-serif" font-size="7" font-weight="bold" fill="#334155">C: STUDENT NAME</text>
      <text x="245" y="39" font-family="Arial, sans-serif" font-size="7" font-weight="bold" fill="#334155">D: EVENT NUMBER</text>
      <text x="350" y="39" font-family="Arial, sans-serif" font-size="7" font-weight="bold" fill="#334155">E: SESSION DATE</text>
      <text x="440" y="39" font-family="Arial, sans-serif" font-size="7" font-weight="bold" fill="#334155">F: STATUS</text>
      <text x="495" y="39" font-family="Arial, sans-serif" font-size="7" font-weight="bold" fill="#334155">G: IP ADDRESS</text>
      <text x="580" y="39" font-family="Arial, sans-serif" font-size="7" font-weight="bold" fill="#334155">H: DEVICE HASH</text>

      <!-- Row 1 -->
      <rect x="5" y="45" width="670" height="18" fill="#ffffff"/>
      <text x="15" y="57" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">1</text>
      <text x="55" y="57" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">VTU13872</text>
      <text x="135" y="57" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">Jana Ragul M</text>
      <text x="245" y="57" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">EVT-2026-08 (3D Print)</text>
      <text x="350" y="57" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">2026-10-26 09:14:22</text>
      <text x="440" y="57" font-family="Arial, sans-serif" font-size="6.5" font-weight="bold" fill="#15803d">Present (FN)</text>
      <text x="495" y="57" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">172.16.4.112</text>
      <text x="580" y="57" font-family="Courier, monospace" font-size="6" fill="#475569">8f4a2b9c7e11...</text>

      <!-- Row 2 -->
      <rect x="5" y="63" width="670" height="18" fill="#f8fafc"/>
      <text x="15" y="75" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">2</text>
      <text x="55" y="75" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">VTU14105</text>
      <text x="135" y="75" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">Priya Dharshini</text>
      <text x="245" y="75" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">EVT-2026-08 (3D Print)</text>
      <text x="350" y="75" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">2026-10-26 09:15:04</text>
      <text x="440" y="75" font-family="Arial, sans-serif" font-size="6.5" font-weight="bold" fill="#15803d">Present (FN)</text>
      <text x="495" y="75" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">172.16.4.118</text>
      <text x="580" y="75" font-family="Courier, monospace" font-size="6" fill="#475569">c12d4a990e44...</text>

      <!-- Row 3 -->
      <rect x="5" y="81" width="670" height="18" fill="#ffffff"/>
      <text x="15" y="93" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">3</text>
      <text x="55" y="93" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">VTU15022</text>
      <text x="135" y="93" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">Karthik Raja S</text>
      <text x="245" y="93" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">EVT-2026-08 (3D Print)</text>
      <text x="350" y="93" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">2026-10-26 09:16:30</text>
      <text x="440" y="93" font-family="Arial, sans-serif" font-size="6.5" font-weight="bold" fill="#15803d">Present (FN)</text>
      <text x="495" y="93" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">172.16.4.122</text>
      <text x="580" y="93" font-family="Courier, monospace" font-size="6" fill="#475569">44a0b27fe811...</text>

      <!-- Row 4 -->
      <rect x="5" y="99" width="670" height="18" fill="#f8fafc"/>
      <text x="15" y="111" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">4</text>
      <text x="55" y="111" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">VTU16218</text>
      <text x="135" y="111" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">Divya Sharon</text>
      <text x="245" y="111" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">EVT-2026-08 (3D Print)</text>
      <text x="350" y="111" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">2026-10-26 09:17:15</text>
      <text x="440" y="111" font-family="Arial, sans-serif" font-size="6.5" font-weight="bold" fill="#15803d">Present (FN)</text>
      <text x="495" y="111" font-family="Arial, sans-serif" font-size="6.5" fill="#1e293b">172.16.4.135</text>
      <text x="580" y="111" font-family="Courier, monospace" font-size="6" fill="#475569">99cc41fa0021...</text>

      <!-- Row 5 (Blocked Proxy Attempt) -->
      <rect x="5" y="117" width="670" height="18" fill="#fef2f2"/>
      <text x="15" y="129" font-family="Arial, sans-serif" font-size="6.5" fill="#dc2626">5</text>
      <text x="55" y="129" font-family="Arial, sans-serif" font-size="6.5" fill="#dc2626">VTU15890</text>
      <text x="135" y="129" font-family="Arial, sans-serif" font-size="6.5" fill="#dc2626">Surya Kumar M (Proxy)</text>
      <text x="245" y="129" font-family="Arial, sans-serif" font-size="6.5" fill="#dc2626">EVT-2026-08 (3D Print)</text>
      <text x="350" y="129" font-family="Arial, sans-serif" font-size="6.5" fill="#dc2626">2026-10-26 09:18:02</text>
      <text x="440" y="129" font-family="Arial, sans-serif" font-size="6.5" font-weight="bold" fill="#dc2626">BLOCKED (403)</text>
      <text x="495" y="129" font-family="Arial, sans-serif" font-size="6.5" fill="#dc2626">172.16.4.112</text>
      <text x="580" y="129" font-family="Courier, monospace" font-size="6" fill="#dc2626">8f4a2b9c7e11 [COLLISION]</text>

      <!-- Grid lines -->
      <line x1="50" y1="27" x2="50" y2="155" stroke="#cbd5e1"/>
      <line x1="130" y1="27" x2="130" y2="155" stroke="#cbd5e1"/>
      <line x1="240" y1="27" x2="240" y2="155" stroke="#cbd5e1"/>
      <line x1="345" y1="27" x2="345" y2="155" stroke="#cbd5e1"/>
      <line x1="435" y1="27" x2="435" y2="155" stroke="#cbd5e1"/>
      <line x1="490" y1="27" x2="490" y2="155" stroke="#cbd5e1"/>
      <line x1="575" y1="27" x2="575" y2="155" stroke="#cbd5e1"/>
    </svg>
  `,

  // Figure 5.3.5: Sample Email Notification to Parent / Student
  fig5_3_5_EmailPreview: `
    <svg width="680" height="175" viewBox="0 0 680 175" xmlns="http://www.w3.org/2000/svg" style="max-width:100%; height:auto;">
      <!-- Email Container Frame -->
      <rect x="70" y="5" width="540" height="165" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
      
      <!-- Email Header Banner -->
      <rect x="70" y="5" width="540" height="30" rx="6" fill="#1e3a8a"/>
      <text x="340" y="24" font-family="Arial, sans-serif" font-size="8.5" font-weight="bold" fill="#ffffff" text-anchor="middle">AICTE IDEA LAB — VEL TECH R&amp;D INSTITUTE</text>

      <!-- Email Body -->
      <text x="90" y="50" font-family="Arial, sans-serif" font-size="7.5" fill="#334155">From: <tspan font-weight="bold">AICTE IDEA Lab Notification &lt;noreply@veltech.edu.in&gt;</tspan></text>
      <text x="90" y="62" font-family="Arial, sans-serif" font-size="7.5" fill="#334155">To: <tspan font-weight="bold">janaragul566@gmail.com (Cc: Parent / Guardian)</tspan></text>
      <text x="90" y="74" font-family="Arial, sans-serif" font-size="7.5" fill="#334155">Subject: <tspan font-weight="bold" fill="#1e3a8a">Attendance Confirmation: EVT-2026-08 (Additive Manufacturing)</tspan></text>
      <line x1="90" y1="80" x2="590" y2="80" stroke="#e2e8f0"/>

      <text x="90" y="94" font-family="Arial, sans-serif" font-size="7.5" fill="#1e293b">Dear <tspan font-weight="bold">Jana Ragul M (VH Number: 13872)</tspan>,</text>
      <text x="90" y="108" font-family="Arial, sans-serif" font-size="7" fill="#475569">Your presence has been successfully registered for the AICTE IDEA Lab session on <tspan font-weight="bold">26-Oct-2026 (FN)</tspan>.</text>
      
      <!-- Event highlight box -->
      <rect x="90" y="115" width="370" height="36" rx="3" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="100" y="128" font-family="Arial, sans-serif" font-size="7" font-weight="bold" fill="#1e3a8a">Event: Additive Manufacturing &amp; 3D Prototyping Workshop</text>
      <text x="100" y="140" font-family="Arial, sans-serif" font-size="6.5" fill="#16a34a">✓ Attendance Status: PRESENT | Skill Points Earned: +50 Points</text>

      <!-- QR Certificate Badge on right -->
      <g transform="translate(480, 105)">
        <rect x="0" y="0" width="105" height="50" rx="3" fill="#eff6ff" stroke="#3b82f6"/>
        <text x="52" y="15" font-family="Arial, sans-serif" font-size="6" font-weight="bold" fill="#1e3a8a" text-anchor="middle">VERIFIED BADGE</text>
        <rect x="10" y="20" width="25" height="25" fill="#1e3a8a"/>
        <text x="40" y="28" font-family="Arial, sans-serif" font-size="5.5" fill="#475569">Token: #9a04</text>
        <text x="40" y="38" font-family="Arial, sans-serif" font-size="5.5" fill="#2563eb">View Cert &gt;</text>
      </g>
    </svg>
  `,

  // Accuracy Analysis Chart (Page 18)
  fig5_AccuracyChart: `
    <svg width="680" height="150" viewBox="0 0 680 150" xmlns="http://www.w3.org/2000/svg" style="max-width:100%; height:auto;">
      <rect x="10" y="5" width="660" height="140" rx="6" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="340" y="20" font-family="Arial, sans-serif" font-size="8" font-weight="bold" fill="#1e3a8a" text-anchor="middle">COMPARATIVE ACCURACY &amp; PROXY ATTEMPT BLOCKING RATE (%)</text>

      <!-- Axes -->
      <line x1="80" y1="35" x2="80" y2="120" stroke="#64748b" stroke-width="1.2"/>
      <line x1="80" y1="120" x2="630" y2="120" stroke="#64748b" stroke-width="1.2"/>

      <!-- Ticks Y -->
      <text x="72" y="40" font-family="Arial, sans-serif" font-size="6.5" fill="#64748b" text-anchor="end">100%</text>
      <line x1="77" y1="38" x2="630" y2="38" stroke="#e2e8f0" stroke-dasharray="2 2"/>
      <text x="72" y="70" font-family="Arial, sans-serif" font-size="6.5" fill="#64748b" text-anchor="end">75%</text>
      <line x1="77" y1="68" x2="630" y2="68" stroke="#e2e8f0" stroke-dasharray="2 2"/>
      <text x="72" y="100" font-family="Arial, sans-serif" font-size="6.5" fill="#64748b" text-anchor="end">50%</text>
      <line x1="77" y1="98" x2="630" y2="98" stroke="#e2e8f0" stroke-dasharray="2 2"/>
      <text x="72" y="122" font-family="Arial, sans-serif" font-size="6.5" fill="#64748b" text-anchor="end">0%</text>

      <!-- Bars Mode 1: Manual Paper -->
      <rect x="120" y="75" width="35" height="45" fill="#94a3b8"/>
      <text x="137" y="70" font-family="Arial, sans-serif" font-size="6.5" font-weight="bold" fill="#475569" text-anchor="middle">58%</text>
      <rect x="160" y="112" width="35" height="8" fill="#ef4444"/>
      <text x="177" y="108" font-family="Arial, sans-serif" font-size="6.5" font-weight="bold" fill="#dc2626" text-anchor="middle">12%</text>
      <text x="157" y="132" font-family="Arial, sans-serif" font-size="6.5" fill="#334155" text-anchor="middle">Manual Paper</text>

      <!-- Bars Mode 2: Standard Web Form -->
      <rect x="250" y="60" width="35" height="60" fill="#60a5fa"/>
      <text x="267" y="55" font-family="Arial, sans-serif" font-size="6.5" font-weight="bold" fill="#2563eb" text-anchor="middle">72%</text>
      <rect x="290" y="98" width="35" height="22" fill="#ef4444"/>
      <text x="307" y="94" font-family="Arial, sans-serif" font-size="6.5" font-weight="bold" fill="#dc2626" text-anchor="middle">24%</text>
      <text x="287" y="132" font-family="Arial, sans-serif" font-size="6.5" fill="#334155" text-anchor="middle">Basic Web Form</text>

      <!-- Bars Mode 3: Fingerprint / Biometric Kiosk -->
      <rect x="380" y="46" width="35" height="74" fill="#3b82f6"/>
      <text x="397" y="42" font-family="Arial, sans-serif" font-size="6.5" font-weight="bold" fill="#1e40af" text-anchor="middle">91%</text>
      <rect x="420" y="52" width="35" height="68" fill="#f59e0b"/>
      <text x="437" y="48" font-family="Arial, sans-serif" font-size="6.5" font-weight="bold" fill="#b45309" text-anchor="middle">83%</text>
      <text x="417" y="132" font-family="Arial, sans-serif" font-size="6.5" fill="#334155" text-anchor="middle">Biometric Kiosk</text>

      <!-- Bars Mode 4: Proposed AICTE IDEA Lab (WebAuthn + Anti-Proxy Lock) -->
      <rect x="510" y="39" width="35" height="81" fill="#10b981"/>
      <text x="527" y="34" font-family="Arial, sans-serif" font-size="6.5" font-weight="bold" fill="#065f46" text-anchor="middle">99.4%</text>
      <rect x="550" y="40" width="35" height="80" fill="#16a34a"/>
      <text x="567" y="35" font-family="Arial, sans-serif" font-size="6.5" font-weight="bold" fill="#166534" text-anchor="middle">99.3%</text>
      <text x="547" y="132" font-family="Arial, sans-serif" font-size="6.5" font-weight="bold" fill="#0f172a" text-anchor="middle">Proposed System</text>

      <!-- Legend -->
      <rect x="520" y="10" width="8" height="6" fill="#3b82f6"/>
      <text x="532" y="15" font-family="Arial, sans-serif" font-size="6" fill="#334155">Overall Attendance Accuracy</text>
      <rect x="600" y="10" width="8" height="6" fill="#16a34a"/>
      <text x="612" y="15" font-family="Arial, sans-serif" font-size="6" fill="#334155">Proxy Rejection Rate</text>
    </svg>
  `
};
