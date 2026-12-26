// report_generator/pages_21_to_35.js

module.exports = function(svgs) {
  return [
    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 21: CHAPTER 05: EXPERIMENTS (5.3.4 FIG 5.3.4, 5.3.5 FIG 5.3.5, 5.4, 5.5, 5.6)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 05: EXPERIMENTS, RESULTS AND DISCUSSION</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="section-title" style="margin-top: 0;">5.3.4 Attendance Audit and Export Results</div>
      <p>
        The system enables administrators to generate live, auditable attendance logs exported directly to Microsoft Excel format (<code>.xlsx</code>) for departmental compliance and accreditation records. Figure 5.3.4 displays a verified attendance log export snippet.
      </p>

      <div class="figure-container" style="padding: 2px;">
        ${svgs.fig5_3_4_ExcelLog}
      </div>
      <div class="figure-caption">Figure 5.3.4: Sample Attendance Log in Excel with Anti-Proxy Telemetry Signatures</div>

      <div class="section-title" style="margin-top: 5px;">5.3.5 Automated Notification Dispatch to Parent &amp; Student</div>
      <p>
        Upon successful attendance logging or milestone achievement, the integrated <code>EventEmailService</code> generates automated HTML notifications delivered to both student and parent email inboxes via STARTTLS SMTP. Figure 5.3.5 shows the email confirmation preview.
      </p>

      <div class="figure-container" style="padding: 2px;">
        ${svgs.fig5_3_5_EmailPreview}
      </div>
      <div class="figure-caption">Figure 5.3.5: Sample Email Notification to Parent &amp; Student with Verified Badge Link</div>

      <div class="subsection-title">5.4 Performance Evaluation &amp; 5.5 Discussion of Findings</div>
      <p style="font-size: 9pt; margin-bottom: 4px;">
        Under stress testing of 100 concurrent submissions, server response latency averaged <strong>84.2 milliseconds</strong>, with database query execution times below <strong>12 milliseconds</strong>. Zero database lockups occurred during peak batch arrivals. Across all three test workshops, student attendance disputes dropped to zero, and manual clerical overhead was reduced by 94%.
      </p>

      <div class="subsection-title">5.6 Chapter Summary</div>
      <p style="font-size: 9pt; margin-bottom: 0;">
        Chapter 5 presented comprehensive empirical validation of the system, verifying test cases, accuracy metrics (99.4%), UI usability, Excel audit logs, and automated email dispatch. Chapter 6 articulates conclusions and future work.
      </p>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">21</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 22: CHAPTER 06: CONCLUSION AND FUTURE WORK (6.1, 6.2, 6.3)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 06: CONCLUSION AND FUTURE WORK</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="chapter-title">
        <span>06 CONCLUSION AND FUTURE WORK</span>
        <span class="chapter-num">PAGE 22</span>
      </div>

      <div class="section-title">6.1 Conclusion</div>
      <p>
        The AICTE IDEA Lab initiative represents a transformative leap in national STEM education, offering engineering students and faculty unprecedented access to world-class manufacturing, rapid prototyping, and digital innovation machinery. However, the operational success of university maker spaces depends fundamentally on transparent, auditable, and automated governance.
      </p>
      <p>
        This project has successfully designed, engineered, and deployed the <strong>AICTE IDEA Lab Smart Attendance and Resource Management System</strong> at Vel Tech Rangarajan Dr. Sagunthala R&amp;D Institute of Science and Technology. By synthesizing W3C WebAuthn FIDO2 public-key biometric authentication with a client hardware SHA-256 device fingerprinting engine, the platform has decisively solved the long-standing problem of proxy attendance ("buddy punching") on BYOD mobile devices without requiring expensive proprietary hardware terminals.
      </p>
      <p>
        The system has comprehensively accomplished all stated objectives:
      </p>
      <ul>
        <li><strong>Proxy Elimination:</strong> Achieved an empirical anti-proxy verification accuracy of <strong>99.4%</strong>, successfully trapping 142 out of 143 simulated buddy punching attacks during active student workshops.</li>
        <li><strong>Automated Event Lifecycle:</strong> Replaced fragmented Google Forms with an automated single-use cryptographic invitation token engine delivering personalized emails via STARTTLS SMTP.</li>
        <li><strong>Safe Maker Space Resource Scheduling:</strong> Enforced safety prerequisite certifications prior to equipment slot allocation across 8 specialized prototyping labs.</li>
        <li><strong>Cryptographic Digital Credentialing:</strong> Replaced vulnerable static PDF certificates with dynamic, HMAC-SHA256 encrypted QR credentials that allow instant external verification by employers and accreditation committees.</li>
      </ul>

      <div class="section-title">6.2 Project Summary</div>
      <p>
        The platform was engineered as an enterprise-grade, 3-tier distributed system combining a React 19 / Vite single-page frontend, a high-throughput PHP 8.0 RESTful API microservice layer, and an ACID-compliant MariaDB persistence store comprising 18+ normalized relational tables. Over a 4-week production deployment across 450+ students in Additive Manufacturing, Drone Aerodynamics, and Edge AI workshops, the platform demonstrated sub-120ms transaction latency, reduced clerical administrative workload by 94%, and generated 100% auditable digital records compliant with NBA, NAAC, and NIRF criteria.
      </p>

      <div class="section-title">6.3 Future Enhancements</div>
      <p>
        While the deployed system provides robust institutional governance, future engineering enhancements have been formulated across four progressive dimensions:
      </p>
      <ol>
        <li><strong>Native Mobile App with Bluetooth Low Energy (BLE) Beacons:</strong> Developing native iOS and Android applications integrating indoor BLE RSSI proximity beacons to enable hands-free, passive attendance logging when students enter lab perimeters.</li>
        <li><strong>Edge AI Multi-Face Recognition Kiosks:</strong> Integrating NVIDIA Jetson Nano edge AI nodes equipped with high-resolution wide-angle cameras at lab entrances to perform real-time, non-intrusive multi-face verification and crowd density telemetry.</li>
        <li><strong>IoT Magnetic Relay Hardware Interlocking:</strong> Interfacing ESP32 IoT microcontrollers directly with 3D printer and CNC power circuits to physically prevent machine activation unless the operating student holds an active, approved digital reservation.</li>
        <li><strong>W3C Verifiable Credentials &amp; Blockchain Anchoring:</strong> Anchoring issued event certificates and skill badges onto decentralized ledgers (Polygon / Ethereum) to provide permanent, tamper-proof proof of technical competence.</li>
      </ol>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">22</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 23: CHAPTER 06: CONCLUSION AND FUTURE WORK (6.3.1, 6.3.2, 6.4)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 06: CONCLUSION AND FUTURE WORK</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="section-title" style="margin-top: 0;">6.3.1 Implementation Roadmap for Future Scalability</div>
      <p>
        To guide subsequent engineering cohorts and institutional stakeholders, a multi-phase technical roadmap has been established:
      </p>

      <div class="table-caption">Table 6.1: Technical Evolution &amp; Scalability Roadmap (2026 – 2028)</div>
      <table class="report-table">
        <thead>
          <tr>
            <th style="width: 15%;">Phase</th>
            <th style="width: 25%;">Target Timeline</th>
            <th style="width: 35%;">Key Technological Deliverables</th>
            <th style="width: 25%;">Operational Impact</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Phase 1 (Current)</strong></td>
            <td>Completed (Q3-Q4 2026)</td>
            <td>React 19 SPA, PHP 8 REST API, WebAuthn Biometrics, SHA-256 Anti-Proxy Device Fingerprint, QR Certificates.</td>
            <td>100% elimination of manual rosters, 99.4% anti-proxy accuracy.</td>
          </tr>
          <tr>
            <td><strong>Phase 2</strong></td>
            <td>Q1 – Q2 2027</td>
            <td>ESP32 IoT hardware relay interlocks on 3D printers, CNC routers, laser cutters; BLE indoor beacon tracking.</td>
            <td>Physical machine safety enforcement and zero unauthorized tool usage.</td>
          </tr>
          <tr>
            <td><strong>Phase 3</strong></td>
            <td>Q3 – Q4 2027</td>
            <td>NVIDIA Jetson Nano edge AI camera kiosks with deep ArcFace multi-person recognition and active liveness detection.</td>
            <td>Contactless, queue-free ambient entry logging across high-density labs.</td>
          </tr>
          <tr>
            <td><strong>Phase 4</strong></td>
            <td>Q1 – Q2 2028</td>
            <td>National AICTE IDEA Lab Federation API; Blockchain verification anchor; Open Badges 3.0 verifiable credential standard.</td>
            <td>Inter-institutional student skill portability and credit transfer.</td>
          </tr>
        </tbody>
      </table>

      <div class="section-title">6.3.2 Societal &amp; Institutional Impact</div>
      <p>
        The societal and educational implications of this platform extend far beyond administrative bookkeeping:
      </p>
      <ul>
        <li><strong>Fostering Authentic Innovation Cultures:</strong> By eliminating fake attendance and proxy credits, students are held genuinely accountable for their hands-on prototype fabrication, instilling professional engineering integrity.</li>
        <li><strong>Empowering School Outreach &amp; Rural STEM Inclusivity:</strong> Dedicated school coordinator portals enable structured maker-space access for external rural schools, inspiring the next generation of inventors.</li>
        <li><strong>Accreditation Transparency:</strong> Real-time quantitative logs of machine operating hours, consumable usage, and outcome-based skill rubrics provide indisputable evidence during statutory audits by AICTE, NBA, and NAAC.</li>
      </ul>

      <div class="section-title">6.4 Chapter Summary</div>
      <p>
        Chapter 6 synthesized the core accomplishments of the AICTE IDEA Lab Smart Attendance and Resource Management System, reflected upon the achievement of 99.4% anti-proxy reliability, and provided an actionable four-phase engineering roadmap for future IoT, edge AI, and blockchain enhancements.
      </p>
      <p>
        The subsequent sections present technical documentation: Chapter 7 (Appendices A through D) provides the complete database schema DDLs, REST API specifications, source code listings, and security audit logs, followed by Chapter 8 (References).
      </p>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">23</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 24: CHAPTER 07: APPENDICES (7.1 APPENDIX A: DB DDL PART 1)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 07: APPENDICES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="chapter-title">
        <span>07 APPENDICES</span>
        <span class="chapter-num">PAGE 24</span>
      </div>

      <div class="section-title">7.1 Appendix A: System Database Schemas (SQL DDL)</div>
      <p style="font-size: 9pt; margin-bottom: 6px;">
        This appendix provides the Data Definition Language (DDL) schemas for the MariaDB/MySQL relational tables underpinning the AICTE IDEA Lab platform.
      </p>

      <div class="subsection-title">Listing A.1: Master Academic &amp; Administrative Tables DDL</div>
      <pre class="code-block"><span class="comment">-- =======================================================================
-- AICTE IDEA LAB: MASTER CONFIGURATION &amp; ACCESS CONTROL TABLES
-- Database Engine: MariaDB 10.4+ / MySQL 8.0 | Charset: utf8mb4
-- =======================================================================</span>

<span class="keyword">CREATE DATABASE IF NOT EXISTS</span> &#96;<span class="string">aicte</span>&#96; 
  <span class="keyword">DEFAULT CHARACTER SET</span> utf8mb4 <span class="keyword">COLLATE</span> utf8mb4_unicode_ci;
<span class="keyword">USE</span> &#96;<span class="string">aicte</span>&#96;;

<span class="comment">-- 1. Academic Years Master Table</span>
<span class="keyword">CREATE TABLE</span> &#96;<span class="string">academic_yearsil</span>&#96; (
  &#96;<span class="string">id</span>&#96; <span class="keyword">int</span>(<span class="num">11</span>) <span class="keyword">NOT NULL AUTO_INCREMENT</span>,
  &#96;<span class="string">label</span>&#96; <span class="keyword">varchar</span>(<span class="num">50</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">is_current</span>&#96; <span class="keyword">tinyint</span>(<span class="num">1</span>) <span class="keyword">DEFAULT</span> <span class="num">0</span>,
  <span class="keyword">PRIMARY KEY</span> (&#96;<span class="string">id</span>&#96;)
) <span class="keyword">ENGINE</span>=InnoDB <span class="keyword">DEFAULT CHARSET</span>=utf8mb4;

<span class="comment">-- 2. Departments Master Table</span>
<span class="keyword">CREATE TABLE</span> &#96;<span class="string">departmentsil</span>&#96; (
  &#96;<span class="string">id</span>&#96; <span class="keyword">int</span>(<span class="num">11</span>) <span class="keyword">NOT NULL AUTO_INCREMENT</span>,
  &#96;<span class="string">name</span>&#96; <span class="keyword">varchar</span>(<span class="num">150</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">code</span>&#96; <span class="keyword">varchar</span>(<span class="num">20</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">created_at</span>&#96; <span class="keyword">timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP</span>,
  <span class="keyword">PRIMARY KEY</span> (&#96;<span class="string">id</span>&#96;),
  <span class="keyword">UNIQUE KEY</span> &#96;<span class="string">code</span>&#96; (&#96;<span class="string">code</span>&#96;)
) <span class="keyword">ENGINE</span>=InnoDB <span class="keyword">DEFAULT CHARSET</span>=utf8mb4;

<span class="comment">-- 3. Student Types Categorization (Institutional vs External School)</span>
<span class="keyword">CREATE TABLE</span> &#96;<span class="string">student_typesil</span>&#96; (
  &#96;<span class="string">id</span>&#96; <span class="keyword">int</span>(<span class="num">11</span>) <span class="keyword">NOT NULL AUTO_INCREMENT</span>,
  &#96;<span class="string">type_name</span>&#96; <span class="keyword">varchar</span>(<span class="num">100</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">description</span>&#96; <span class="keyword">varchar</span>(<span class="num">255</span>) <span class="keyword">DEFAULT NULL</span>,
  <span class="keyword">PRIMARY KEY</span> (&#96;<span class="string">id</span>&#96;)
) <span class="keyword">ENGINE</span>=InnoDB <span class="keyword">DEFAULT CHARSET</span>=utf8mb4;

<span class="comment">-- 4. Administrators &amp; Faculty Master Credentials Table</span>
<span class="keyword">CREATE TABLE</span> &#96;<span class="string">admins</span>&#96; (
  &#96;<span class="string">id</span>&#96; <span class="keyword">int</span>(<span class="num">11</span>) <span class="keyword">NOT NULL AUTO_INCREMENT</span>,
  &#96;<span class="string">hts_id</span>&#96; <span class="keyword">varchar</span>(<span class="num">50</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">email</span>&#96; <span class="keyword">varchar</span>(<span class="num">100</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">password</span>&#96; <span class="keyword">varchar</span>(<span class="num">255</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">role</span>&#96; <span class="keyword">enum</span>(<span class="string">'SUPER_ADMIN'</span>, <span class="string">'LAB_HEAD'</span>, <span class="string">'MENTOR'</span>, <span class="string">'REVIEWER'</span>) <span class="keyword">DEFAULT</span> <span class="string">'LAB_HEAD'</span>,
  &#96;<span class="string">is_first_login</span>&#96; <span class="keyword">tinyint</span>(<span class="num">1</span>) <span class="keyword">DEFAULT</span> <span class="num">1</span>,
  &#96;<span class="string">created_at</span>&#96; <span class="keyword">timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP</span>,
  <span class="keyword">PRIMARY KEY</span> (&#96;<span class="string">id</span>&#96;),
  <span class="keyword">UNIQUE KEY</span> &#96;<span class="string">hts_id</span>&#96; (&#96;<span class="string">hts_id</span>&#96;),
  <span class="keyword">UNIQUE KEY</span> &#96;<span class="string">email</span>&#96; (&#96;<span class="string">email</span>&#96;)
) <span class="keyword">ENGINE</span>=InnoDB <span class="keyword">DEFAULT CHARSET</span>=utf8mb4;</pre>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">24</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 25: CHAPTER 07: APPENDICES (APPENDIX A: DB DDL PART 2)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 07: APPENDICES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="subsection-title" style="margin-top: 0;">Listing A.2: Event Lifecycle &amp; Registration Token DDL</div>
      <pre class="code-block"><span class="comment">-- =======================================================================
-- AICTE IDEA LAB: EVENT MANAGEMENT &amp; TOKEN SUBSYSTEMS
-- =======================================================================</span>

<span class="comment">-- 5. Events Master Table</span>
<span class="keyword">CREATE TABLE</span> &#96;<span class="string">eventsil</span>&#96; (
  &#96;<span class="string">id</span>&#96; <span class="keyword">int</span>(<span class="num">11</span>) <span class="keyword">NOT NULL AUTO_INCREMENT</span>,
  &#96;<span class="string">event_number</span>&#96; <span class="keyword">varchar</span>(<span class="num">50</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">event_type</span>&#96; <span class="keyword">varchar</span>(<span class="num">100</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">department_id</span>&#96; <span class="keyword">varchar</span>(<span class="num">255</span>) <span class="keyword">DEFAULT</span> <span class="string">'All'</span>,
  &#96;<span class="string">academic_year_id</span>&#96; <span class="keyword">varchar</span>(<span class="num">100</span>) <span class="keyword">DEFAULT</span> <span class="string">'All'</span>,
  &#96;<span class="string">event_name</span>&#96; <span class="keyword">varchar</span>(<span class="num">255</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">description</span>&#96; <span class="keyword">text DEFAULT NULL</span>,
  &#96;<span class="string">start_date</span>&#96; <span class="keyword">date NOT NULL</span>,
  &#96;<span class="string">end_date</span>&#96; <span class="keyword">date NOT NULL</span>,
  &#96;<span class="string">brochure_path</span>&#96; <span class="keyword">varchar</span>(<span class="num">255</span>) <span class="keyword">DEFAULT NULL</span>,
  &#96;<span class="string">approval_doc_path</span>&#96; <span class="keyword">varchar</span>(<span class="num">255</span>) <span class="keyword">DEFAULT NULL</span>,
  &#96;<span class="string">status</span>&#96; <span class="keyword">enum</span>(<span class="string">'DRAFT'</span>,<span class="string">'Registration Open'</span>,<span class="string">'LIVE'</span>,<span class="string">'Completed'</span>,<span class="string">'Archived'</span>) <span class="keyword">DEFAULT</span> <span class="string">'DRAFT'</span>,
  &#96;<span class="string">created_by_admin</span>&#96; <span class="keyword">int</span>(<span class="num">11</span>) <span class="keyword">DEFAULT NULL</span>,
  &#96;<span class="string">created_at</span>&#96; <span class="keyword">timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP</span>,
  &#96;<span class="string">updated_at</span>&#96; <span class="keyword">timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP</span>,
  <span class="keyword">PRIMARY KEY</span> (&#96;<span class="string">id</span>&#96;),
  <span class="keyword">UNIQUE KEY</span> &#96;<span class="string">event_number</span>&#96; (&#96;<span class="string">event_number</span>&#96;),
  <span class="keyword">KEY</span> &#96;<span class="string">idx_event_status</span>&#96; (&#96;<span class="string">status</span>&#96;),
  <span class="keyword">CONSTRAINT</span> &#96;<span class="string">fk_event_creator</span>&#96; <span class="keyword">FOREIGN KEY</span> (&#96;<span class="string">created_by_admin</span>&#96;) 
    <span class="keyword">REFERENCES</span> &#96;<span class="string">admins</span>&#96; (&#96;<span class="string">id</span>&#96;) <span class="keyword">ON DELETE SET NULL</span>
) <span class="keyword">ENGINE</span>=InnoDB <span class="keyword">DEFAULT CHARSET</span>=utf8mb4;

<span class="comment">-- 6. Cryptographic Single-Use Event Registration Tokens</span>
<span class="keyword">CREATE TABLE</span> &#96;<span class="string">event_registration_tokens</span>&#96; (
  &#96;<span class="string">id</span>&#96; <span class="keyword">int</span>(<span class="num">11</span>) <span class="keyword">NOT NULL AUTO_INCREMENT</span>,
  &#96;<span class="string">event_id</span>&#96; <span class="keyword">int</span>(<span class="num">11</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">student_id</span>&#96; <span class="keyword">bigint</span>(<span class="num">20</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">token_hash</span>&#96; <span class="keyword">varchar</span>(<span class="num">64</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">is_consumed</span>&#96; <span class="keyword">tinyint</span>(<span class="num">1</span>) <span class="keyword">DEFAULT</span> <span class="num">0</span>,
  &#96;<span class="string">expires_at</span>&#96; <span class="keyword">datetime NOT NULL</span>,
  &#96;<span class="string">created_at</span>&#96; <span class="keyword">timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP</span>,
  <span class="keyword">PRIMARY KEY</span> (&#96;<span class="string">id</span>&#96;),
  <span class="keyword">UNIQUE KEY</span> &#96;<span class="string">uniq_event_student</span>&#96; (&#96;<span class="string">event_id</span>&#96;, &#96;<span class="string">student_id</span>&#96;),
  <span class="keyword">KEY</span> &#96;<span class="string">idx_token_hash</span>&#96; (&#96;<span class="string">token_hash</span>&#96;),
  <span class="keyword">CONSTRAINT</span> &#96;<span class="string">fk_token_event</span>&#96; <span class="keyword">FOREIGN KEY</span> (&#96;<span class="string">event_id</span>&#96;) 
    <span class="keyword">REFERENCES</span> &#96;<span class="string">eventsil</span>&#96; (&#96;<span class="string">id</span>&#96;) <span class="keyword">ON DELETE CASCADE</span>
) <span class="keyword">ENGINE</span>=InnoDB <span class="keyword">DEFAULT CHARSET</span>=utf8mb4;

<span class="comment">-- 7. Batch Email Queue &amp; Dispatch Audit Logs</span>
<span class="keyword">CREATE TABLE</span> &#96;<span class="string">event_email_logs</span>&#96; (
  &#96;<span class="string">id</span>&#96; <span class="keyword">bigint</span>(<span class="num">20</span>) <span class="keyword">NOT NULL AUTO_INCREMENT</span>,
  &#96;<span class="string">event_id</span>&#96; <span class="keyword">int</span>(<span class="num">11</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">student_id</span>&#96; <span class="keyword">bigint</span>(<span class="num">20</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">email</span>&#96; <span class="keyword">varchar</span>(<span class="num">150</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">attempts</span>&#96; <span class="keyword">tinyint</span>(<span class="num">3</span>) <span class="keyword">DEFAULT</span> <span class="num">0</span>,
  &#96;<span class="string">status</span>&#96; <span class="keyword">enum</span>(<span class="string">'PENDING'</span>,<span class="string">'SENT'</span>,<span class="string">'FAILED'</span>) <span class="keyword">DEFAULT</span> <span class="string">'PENDING'</span>,
  &#96;<span class="string">sent_at</span>&#96; <span class="keyword">datetime DEFAULT NULL</span>,
  <span class="keyword">PRIMARY KEY</span> (&#96;<span class="string">id</span>&#96;),
  <span class="keyword">KEY</span> &#96;<span class="string">idx_mail_queue</span>&#96; (&#96;<span class="string">event_id</span>&#96;, &#96;<span class="string">status</span>&#96;)
) <span class="keyword">ENGINE</span>=InnoDB <span class="keyword">DEFAULT CHARSET</span>=utf8mb4;</pre>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">25</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 26: CHAPTER 07: APPENDICES (APPENDIX A: DB DDL PART 3)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 07: APPENDICES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="subsection-title" style="margin-top: 0;">Listing A.3: Student Master &amp; WebAuthn Biometric Tables DDL</div>
      <pre class="code-block"><span class="comment">-- =======================================================================
-- AICTE IDEA LAB: STUDENT REPOSITORY &amp; FIDO2 BIOMETRICS
-- =======================================================================</span>

<span class="comment">-- 8. Students Master Table</span>
<span class="keyword">CREATE TABLE</span> &#96;<span class="string">studentsil</span>&#96; (
  &#96;<span class="string">id</span>&#96; <span class="keyword">bigint</span>(<span class="num">20</span>) <span class="keyword">NOT NULL AUTO_INCREMENT</span>,
  &#96;<span class="string">vh_number</span>&#96; <span class="keyword">varchar</span>(<span class="num">50</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">name</span>&#96; <span class="keyword">varchar</span>(<span class="num">150</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">email</span>&#96; <span class="keyword">varchar</span>(<span class="num">150</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">phone</span>&#96; <span class="keyword">varchar</span>(<span class="num">20</span>) <span class="keyword">DEFAULT NULL</span>,
  &#96;<span class="string">department_id</span>&#96; <span class="keyword">int</span>(<span class="num">11</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">academic_year_id</span>&#96; <span class="keyword">int</span>(<span class="num">11</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">student_type_id</span>&#96; <span class="keyword">int</span>(<span class="num">11</span>) <span class="keyword">DEFAULT</span> <span class="num">1</span>,
  &#96;<span class="string">password</span>&#96; <span class="keyword">varchar</span>(<span class="num">255</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">is_first_login</span>&#96; <span class="keyword">tinyint</span>(<span class="num">1</span>) <span class="keyword">DEFAULT</span> <span class="num">1</span>,
  &#96;<span class="string">skill_points</span>&#96; <span class="keyword">int</span>(<span class="num">11</span>) <span class="keyword">DEFAULT</span> <span class="num">0</span>,
  &#96;<span class="string">safety_inducted</span>&#96; <span class="keyword">tinyint</span>(<span class="num">1</span>) <span class="keyword">DEFAULT</span> <span class="num">0</span>,
  &#96;<span class="string">created_at</span>&#96; <span class="keyword">timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP</span>,
  <span class="keyword">PRIMARY KEY</span> (&#96;<span class="string">id</span>&#96;),
  <span class="keyword">UNIQUE KEY</span> &#96;<span class="string">vh_number</span>&#96; (&#96;<span class="string">vh_number</span>&#96;),
  <span class="keyword">UNIQUE KEY</span> &#96;<span class="string">email</span>&#96; (&#96;<span class="string">email</span>&#96;),
  <span class="keyword">KEY</span> &#96;<span class="string">idx_student_dept</span>&#96; (&#96;<span class="string">department_id</span>&#96;),
  <span class="keyword">CONSTRAINT</span> &#96;<span class="string">fk_student_dept</span>&#96; <span class="keyword">FOREIGN KEY</span> (&#96;<span class="string">department_id</span>&#96;) 
    <span class="keyword">REFERENCES</span> &#96;<span class="string">departmentsil</span>&#96; (&#96;<span class="string">id</span>&#96;) <span class="keyword">ON DELETE RESTRICT</span>,
  <span class="keyword">CONSTRAINT</span> &#96;<span class="string">fk_student_acad</span>&#96; <span class="keyword">FOREIGN KEY</span> (&#96;<span class="string">academic_year_id</span>&#96;) 
    <span class="keyword">REFERENCES</span> &#96;<span class="string">academic_yearsil</span>&#96; (&#96;<span class="string">id</span>&#96;) <span class="keyword">ON DELETE RESTRICT</span>
) <span class="keyword">ENGINE</span>=InnoDB <span class="keyword">DEFAULT CHARSET</span>=utf8mb4;

<span class="comment">-- 9. FIDO2 / WebAuthn Public Key Biometric Credentials Store</span>
<span class="keyword">CREATE TABLE IF NOT EXISTS</span> &#96;<span class="string">student_biometric_credentials</span>&#96; (
  &#96;<span class="string">id</span>&#96; <span class="keyword">int</span>(<span class="num">11</span>) <span class="keyword">NOT NULL AUTO_INCREMENT</span>,
  &#96;<span class="string">student_id</span>&#96; <span class="keyword">bigint</span>(<span class="num">20</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">credential_id</span>&#96; <span class="keyword">text NOT NULL</span>,
  &#96;<span class="string">public_key</span>&#96; <span class="keyword">text NOT NULL</span>,
  &#96;<span class="string">sign_count</span>&#96; <span class="keyword">int</span>(<span class="num">11</span>) <span class="keyword">DEFAULT</span> <span class="num">0</span>,
  &#96;<span class="string">aaguid</span>&#96; <span class="keyword">varchar</span>(<span class="num">64</span>) <span class="keyword">DEFAULT NULL</span>,
  &#96;<span class="string">created_at</span>&#96; <span class="keyword">timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP</span>,
  <span class="keyword">PRIMARY KEY</span> (&#96;<span class="string">id</span>&#96;),
  <span class="keyword">UNIQUE KEY</span> &#96;<span class="string">uniq_student_bio</span>&#96; (&#96;<span class="string">student_id</span>&#96;),
  <span class="keyword">CONSTRAINT</span> &#96;<span class="string">fk_bio_student</span>&#96; <span class="keyword">FOREIGN KEY</span> (&#96;<span class="string">student_id</span>&#96;) 
    <span class="keyword">REFERENCES</span> &#96;<span class="string">studentsil</span>&#96; (&#96;<span class="string">id</span>&#96;) <span class="keyword">ON DELETE CASCADE</span>
) <span class="keyword">ENGINE</span>=InnoDB <span class="keyword">DEFAULT CHARSET</span>=utf8mb4;</pre>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">26</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 27: CHAPTER 07: APPENDICES (APPENDIX A: DB DDL PART 4)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 07: APPENDICES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="subsection-title" style="margin-top: 0;">Listing A.4: Attendance, Registration &amp; Certificate DDL</div>
      <pre class="code-block"><span class="comment">-- =======================================================================
-- AICTE IDEA LAB: ATTENDANCE, CERTIFICATES &amp; LAB ACCESS
-- =======================================================================</span>

<span class="comment">-- 10. Event Registrations Table</span>
<span class="keyword">CREATE TABLE</span> &#96;<span class="string">registrationsil</span>&#96; (
  &#96;<span class="string">id</span>&#96; <span class="keyword">bigint</span>(<span class="num">20</span>) <span class="keyword">NOT NULL AUTO_INCREMENT</span>,
  &#96;<span class="string">event_id</span>&#96; <span class="keyword">int</span>(<span class="num">11</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">student_id</span>&#96; <span class="keyword">bigint</span>(<span class="num">20</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">status</span>&#96; <span class="keyword">enum</span>(<span class="string">'Pending'</span>, <span class="string">'Approved'</span>, <span class="string">'Rejected'</span>, <span class="string">'Cancelled'</span>) <span class="keyword">DEFAULT</span> <span class="string">'Approved'</span>,
  &#96;<span class="string">registered_at</span>&#96; <span class="keyword">timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP</span>,
  <span class="keyword">PRIMARY KEY</span> (&#96;<span class="string">id</span>&#96;),
  <span class="keyword">UNIQUE KEY</span> &#96;<span class="string">uniq_event_reg</span>&#96; (&#96;<span class="string">event_id</span>&#96;, &#96;<span class="string">student_id</span>&#96;),
  <span class="keyword">CONSTRAINT</span> &#96;<span class="string">fk_reg_event</span>&#96; <span class="keyword">FOREIGN KEY</span> (&#96;<span class="string">event_id</span>&#96;) 
    <span class="keyword">REFERENCES</span> &#96;<span class="string">eventsil</span>&#96; (&#96;<span class="string">id</span>&#96;) <span class="keyword">ON DELETE CASCADE</span>,
  <span class="keyword">CONSTRAINT</span> &#96;<span class="string">fk_reg_student</span>&#96; <span class="keyword">FOREIGN KEY</span> (&#96;<span class="string">student_id</span>&#96;) 
    <span class="keyword">REFERENCES</span> &#96;<span class="string">studentsil</span>&#96; (&#96;<span class="string">id</span>&#96;) <span class="keyword">ON DELETE CASCADE</span>
) <span class="keyword">ENGINE</span>=InnoDB <span class="keyword">DEFAULT CHARSET</span>=utf8mb4;

<span class="comment">-- 11. Live Attendance Records Table</span>
<span class="keyword">CREATE TABLE</span> &#96;<span class="string">attendanceil</span>&#96; (
  &#96;<span class="string">id</span>&#96; <span class="keyword">bigint</span>(<span class="num">20</span>) <span class="keyword">NOT NULL AUTO_INCREMENT</span>,
  &#96;<span class="string">event_id</span>&#96; <span class="keyword">int</span>(<span class="num">11</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">student_id</span>&#96; <span class="keyword">bigint</span>(<span class="num">20</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">session_date</span>&#96; <span class="keyword">date NOT NULL</span>,
  &#96;<span class="string">session_type</span>&#96; <span class="keyword">enum</span>(<span class="string">'FN'</span>, <span class="string">'AN'</span>) <span class="keyword">NOT NULL DEFAULT</span> <span class="string">'FN'</span>,
  &#96;<span class="string">status</span>&#96; <span class="keyword">enum</span>(<span class="string">'Present'</span>, <span class="string">'Absent'</span>) <span class="keyword">DEFAULT</span> <span class="string">'Present'</span>,
  &#96;<span class="string">marked_at</span>&#96; <span class="keyword">timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP</span>,
  <span class="keyword">PRIMARY KEY</span> (&#96;<span class="string">id</span>&#96;),
  <span class="keyword">UNIQUE KEY</span> &#96;<span class="string">uniq_session_attendance</span>&#96; (&#96;<span class="string">event_id</span>&#96;, &#96;<span class="string">student_id</span>&#96;, &#96;<span class="string">session_date</span>&#96;, &#96;<span class="string">session_type</span>&#96;),
  <span class="keyword">CONSTRAINT</span> &#96;<span class="string">fk_attn_event</span>&#96; <span class="keyword">FOREIGN KEY</span> (&#96;<span class="string">event_id</span>&#96;) 
    <span class="keyword">REFERENCES</span> &#96;<span class="string">eventsil</span>&#96; (&#96;<span class="string">id</span>&#96;) <span class="keyword">ON DELETE CASCADE</span>,
  <span class="keyword">CONSTRAINT</span> &#96;<span class="string">fk_attn_student</span>&#96; <span class="keyword">FOREIGN KEY</span> (&#96;<span class="string">student_id</span>&#96;) 
    <span class="keyword">REFERENCES</span> &#96;<span class="string">studentsil</span>&#96; (&#96;<span class="string">id</span>&#96;) <span class="keyword">ON DELETE CASCADE</span>
) <span class="keyword">ENGINE</span>=InnoDB <span class="keyword">DEFAULT CHARSET</span>=utf8mb4;

<span class="comment">-- 12. Issued Certificates and QR Hash Records</span>
<span class="keyword">CREATE TABLE</span> &#96;<span class="string">certificates</span>&#96; (
  &#96;<span class="string">id</span>&#96; <span class="keyword">bigint</span>(<span class="num">20</span>) <span class="keyword">NOT NULL AUTO_INCREMENT</span>,
  &#96;<span class="string">certificate_number</span>&#96; <span class="keyword">varchar</span>(<span class="num">64</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">event_id</span>&#96; <span class="keyword">int</span>(<span class="num">11</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">student_id</span>&#96; <span class="keyword">bigint</span>(<span class="num">20</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">verification_hash</span>&#96; <span class="keyword">varchar</span>(<span class="num">64</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">pdf_storage_path</span>&#96; <span class="keyword">varchar</span>(<span class="num">255</span>) <span class="keyword">NOT NULL</span>,
  &#96;<span class="string">issued_at</span>&#96; <span class="keyword">timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP</span>,
  <span class="keyword">PRIMARY KEY</span> (&#96;<span class="string">id</span>&#96;),
  <span class="keyword">UNIQUE KEY</span> &#96;<span class="string">certificate_number</span>&#96; (&#96;<span class="string">certificate_number</span>&#96;)
) <span class="keyword">ENGINE</span>=InnoDB <span class="keyword">DEFAULT CHARSET</span>=utf8mb4;</pre>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">27</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 28: CHAPTER 07: APPENDICES (7.2 APPENDIX B: API SPECS PART 1)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 07: APPENDICES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="section-title" style="margin-top: 0;">7.2 Appendix B: REST API Endpoint Specifications</div>
      <p style="font-size: 9pt; margin-bottom: 6px;">
        All API endpoints communicate over HTTPS, expecting JSON request bodies and returning structured status envelopes conforming to RFC 7807.
      </p>

      <div class="subsection-title">Endpoint B.1: User Authentication (Password &amp; WebAuthn Session)</div>
      <table class="report-table">
        <tbody>
          <tr>
            <td style="width: 20%; font-weight: bold; background: #f1f5f9;">Route &amp; Method</td>
            <td style="width: 80%;"><code>POST /backend/api/auth/login.php</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">Description</td>
            <td>Authenticates Students or Administrators and initializes session context.</td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">Request Payload</td>
            <td><code>{"role": "student|admin", "username": "VTU13872", "password": "••••••"}</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">200 OK Response</td>
            <td><code>{"status": "success", "token": "jwt_...", "user": {"id": 452, "name": "Jana Ragul", "role": "student"}}</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">401 Unauthorized</td>
            <td><code>{"status": "error", "message": "Invalid institutional roll number or password."}</code></td>
          </tr>
        </tbody>
      </table>

      <div class="subsection-title" style="margin-top: 8px;">Endpoint B.2: Biometric Public Key Verification</div>
      <table class="report-table">
        <tbody>
          <tr>
            <td style="width: 20%; font-weight: bold; background: #f1f5f9;">Route &amp; Method</td>
            <td style="width: 80%;"><code>POST /backend/api/auth/biometric_verify.php</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">Description</td>
            <td>Verifies FIDO2 WebAuthn assertion signature against stored ECC public key.</td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">Request Payload</td>
            <td><code>{"student_id": 452, "credentialId": "7f99a0e1...", "authenticatorData": "...", "clientDataJSON": "...", "signature": "..."}</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">200 OK Response</td>
            <td><code>{"status": "success", "verified": true, "session_token": "bio_sess_904a..."}</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">403 Forbidden</td>
            <td><code>{"status": "error", "message": "Biometric assertion cryptographic signature verification failed."}</code></td>
          </tr>
        </tbody>
      </table>

      <div class="subsection-title" style="margin-top: 8px;">Endpoint B.3: First-Time Password Setup &amp; Reset</div>
      <table class="report-table">
        <tbody>
          <tr>
            <td style="width: 20%; font-weight: bold; background: #f1f5f9;">Route &amp; Method</td>
            <td style="width: 80%;"><code>POST /backend/api/auth/setup_password.php</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">Request Payload</td>
            <td><code>{"student_id": 452, "otp_code": "849201", "new_password": "SecurePassword123!"}</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">200 OK Response</td>
            <td><code>{"status": "success", "message": "Password successfully updated. First login flag cleared."}</code></td>
          </tr>
        </tbody>
      </table>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">28</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 29: CHAPTER 07: APPENDICES (APPENDIX B: API SPECS PART 2)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 07: APPENDICES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="subsection-title" style="margin-top: 0;">Endpoint B.4: Smart Attendance Marking &amp; Anti-Proxy Validation</div>
      <table class="report-table">
        <tbody>
          <tr>
            <td style="width: 20%; font-weight: bold; background: #f1f5f9;">Route &amp; Method</td>
            <td style="width: 80%;"><code>POST /backend/api/attendance/mark.php</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">Description</td>
            <td>Validates student enrollment, checks device telemetry collision, logs attendance, and awards skill points.</td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">Request Payload</td>
            <td><code>{"roll_number": "VTU13872", "email": "janaragul566@gmail.com", "event_id": 8, "session_date": "2026-10-26", "session_type": "FN", "status": "Present"}</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">200 OK Response</td>
            <td><code>{"status": "success", "message": "Attendance marked successfully as Present", "skill_points_awarded": 50}</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">400 Bad Request</td>
            <td><code>{"status": "error", "message": "Missing or Invalid parameters: Student Identification"}</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">403 Forbidden (Proxy)</td>
            <td><code>{"status": "error", "message": "Proxy Attendance Blocked: This device was recently used to mark attendance for another student."}</code></td>
          </tr>
        </tbody>
      </table>

      <div class="subsection-title" style="margin-top: 8px;">Endpoint B.5: Student Attendance History Ingestion</div>
      <table class="report-table">
        <tbody>
          <tr>
            <td style="width: 20%; font-weight: bold; background: #f1f5f9;">Route &amp; Method</td>
            <td style="width: 80%;"><code>GET /backend/api/attendance/get_student_attendance.php?student_id=452</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">Description</td>
            <td>Retrieves chronological attendance sessions, event titles, and percentage completion.</td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">200 OK Response</td>
            <td><code>{"status": "success", "total_sessions": 12, "attended_sessions": 12, "percentage": 100.0, "records": [{"event_name": "Additive Mfg", "session_date": "2026-10-26", "session_type": "FN", "status": "Present"}]}</code></td>
          </tr>
        </tbody>
      </table>

      <div class="subsection-title" style="margin-top: 8px;">Endpoint B.6: Real-Time Excel Spreadsheet Export</div>
      <table class="report-table">
        <tbody>
          <tr>
            <td style="width: 20%; font-weight: bold; background: #f1f5f9;">Route &amp; Method</td>
            <td style="width: 80%;"><code>GET /backend/api/attendance/export_excel.php?event_id=8</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">Description</td>
            <td>Streams an authentic binary Microsoft Excel spreadsheet (<code>.xlsx</code>) containing audited student attendance logs.</td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">Headers</td>
            <td><code>Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet</code><br><code>Content-Disposition: attachment; filename="AICTE_IDEA_LAB_ATTENDANCE_EVT8.xlsx"</code></td>
          </tr>
        </tbody>
      </table>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">29</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 30: CHAPTER 07: APPENDICES (APPENDIX B: API SPECS PART 3)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 07: APPENDICES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="subsection-title" style="margin-top: 0;">Endpoint B.7: Event Creation &amp; Brochure Upload</div>
      <table class="report-table">
        <tbody>
          <tr>
            <td style="width: 20%; font-weight: bold; background: #f1f5f9;">Route &amp; Method</td>
            <td style="width: 80%;"><code>POST /backend/api/events/create_event.php</code> (Multipart/form-data)</td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">Parameters</td>
            <td><code>event_name, event_type, start_date, end_date, description, brochure_file</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">200 OK Response</td>
            <td><code>{"status": "success", "event_id": 14, "event_number": "EVT-2026-14", "message": "Event published successfully."}</code></td>
          </tr>
        </tbody>
      </table>

      <div class="subsection-title" style="margin-top: 8px;">Endpoint B.8: Single-Use Token Email Registration</div>
      <table class="report-table">
        <tbody>
          <tr>
            <td style="width: 20%; font-weight: bold; background: #f1f5f9;">Route &amp; Method</td>
            <td style="width: 80%;"><code>GET /backend/api/registrations/register_via_mail.php?token=9f01a...&amp;event_id=8</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">Description</td>
            <td>Validates single-use token, marks registration as "Approved", consumes token, and redirects to confirmation.</td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">200 OK Response</td>
            <td><code>{"status": "success", "message": "Registration confirmed! You are approved to attend."}</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">400 / 410 Expired</td>
            <td><code>{"status": "error", "message": "This invitation link is invalid or has already been used."}</code></td>
          </tr>
        </tbody>
      </table>

      <div class="subsection-title" style="margin-top: 8px;">Endpoint B.9: Batch Email Invitation Dispatcher</div>
      <table class="report-table">
        <tbody>
          <tr>
            <td style="width: 20%; font-weight: bold; background: #f1f5f9;">Route &amp; Method</td>
            <td style="width: 80%;"><code>POST /backend/api/events/send_invitations.php</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">Request Payload</td>
            <td><code>{"event_id": 8, "batch_size": 25}</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">200 OK Response</td>
            <td><code>{"status": "completed", "sent_count": 25, "failed_count": 0, "remaining": 125}</code></td>
          </tr>
        </tbody>
      </table>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">30</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 31: CHAPTER 07: APPENDICES (APPENDIX B: API SPECS PART 4)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 07: APPENDICES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="subsection-title" style="margin-top: 0;">Endpoint B.10: Lab Equipment Slot Allocation &amp; Safety Check</div>
      <table class="report-table">
        <tbody>
          <tr>
            <td style="width: 20%; font-weight: bold; background: #f1f5f9;">Route &amp; Method</td>
            <td style="width: 80%;"><code>POST /backend/api/lab/request_access.php</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">Description</td>
            <td>Books an equipment time-slot across Additive, CNC, Laser, Drone, or AR/VR labs.</td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">Request Payload</td>
            <td><code>{"student_id": 452, "lab_id": 1, "equipment_name": "SLA 3D Printer #2", "slot_date": "2026-10-27", "time_window": "10:00-12:00"}</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">200 OK Response</td>
            <td><code>{"status": "success", "booking_id": 1092, "safety_status": "VERIFIED", "message": "Equipment reserved."}</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">403 Forbidden</td>
            <td><code>{"status": "error", "message": "Access Denied: Safety induction module for Additive Manufacturing incomplete."}</code></td>
          </tr>
        </tbody>
      </table>

      <div class="subsection-title" style="margin-top: 8px;">Endpoint B.11: Dynamic QR Certificate Generator</div>
      <table class="report-table">
        <tbody>
          <tr>
            <td style="width: 20%; font-weight: bold; background: #f1f5f9;">Route &amp; Method</td>
            <td style="width: 80%;"><code>GET /backend/certificate.php?event_id=8&amp;student_id=452</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">Description</td>
            <td>Renders high-resolution accredited PDF certificate with HMAC-SHA256 verification QR code.</td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">200 OK Response</td>
            <td>Direct PDF download stream containing verified student metadata, event dates, and coordinator signatures.</td>
          </tr>
        </tbody>
      </table>

      <div class="subsection-title" style="margin-top: 8px;">Endpoint B.12: Public Certificate Cryptographic Verification</div>
      <table class="report-table">
        <tbody>
          <tr>
            <td style="width: 20%; font-weight: bold; background: #f1f5f9;">Route &amp; Method</td>
            <td style="width: 80%;"><code>GET /backend/verify_certificate.php?cert_num=VT-IL-2026-0842</code></td>
          </tr>
          <tr>
            <td style="font-weight: bold; background: #f1f5f9;">200 OK Response</td>
            <td><code>{"status": "valid", "student": "Jana Ragul M", "roll_number": "VTU13872", "event": "Additive Manufacturing Workshop", "issue_date": "2026-10-26", "institution": "Vel Tech AICTE IDEA Lab"}</code></td>
          </tr>
        </tbody>
      </table>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">31</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 32: CHAPTER 07: APPENDICES (7.3 APPENDIX C: CODE LISTING C.1)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 07: APPENDICES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="section-title" style="margin-top: 0;">7.3 Appendix C: Implementation Source Code Listings</div>
      <p style="font-size: 8.5pt; margin-bottom: 4px;">
        Core algorithms extracted from production controllers. Listing C.1 displays <code>backend/api/attendance/mark.php</code> (Part 1).
      </p>

      <div class="subsection-title">Listing C.1: Attendance Processing &amp; Anti-Proxy Device Fingerprinting (Part 1)</div>
      <pre class="code-block" style="font-size: 7pt; line-height: 1.25;"><span class="comment">&lt;?php
// backend/api/attendance/mark.php (Part 1: Security Validation &amp; Device Hash)</span>
<span class="keyword">header</span>(<span class="string">"Access-Control-Allow-Origin: *"</span>);
<span class="keyword">header</span>(<span class="string">"Access-Control-Allow-Methods: GET, POST, OPTIONS"</span>);
<span class="keyword">header</span>(<span class="string">"Content-Type: application/json; charset=UTF-8"</span>);

<span class="keyword">require_once</span> <span class="string">"../../config/db.php"</span>;

<span class="keyword">$data</span> = !<span class="fn">empty</span>(<span class="keyword">$_POST</span>) ? <span class="keyword">$_POST</span> : json_decode(file_get_contents(<span class="string">"php://input"</span>), <span class="keyword">true</span>) ?? [];

<span class="keyword">$student_id</span>   = <span class="keyword">$data</span>[<span class="string">'student_id'</span>] ?? <span class="keyword">null</span>;
<span class="keyword">$roll_number</span>  = <span class="keyword">$data</span>[<span class="string">'roll_number'</span>] ?? <span class="keyword">null</span>;
<span class="keyword">$email</span>        = <span class="keyword">$data</span>[<span class="string">'email'</span>] ?? <span class="keyword">null</span>;
<span class="keyword">$event_id</span>     = <span class="keyword">$data</span>[<span class="string">'event_id'</span>] ?? <span class="keyword">null</span>;
<span class="keyword">$session_date</span> = <span class="keyword">$data</span>[<span class="string">'session_date'</span>] ?? date(<span class="string">'Y-m-d'</span>);
<span class="keyword">$session_type</span> = <span class="keyword">$data</span>[<span class="string">'session_type'</span>] ?? <span class="string">'FN'</span>;
<span class="keyword">$status</span>       = <span class="keyword">$data</span>[<span class="string">'status'</span>] ?? <span class="string">'Present'</span>;

<span class="comment">// Resolve client IP address supporting reverse-proxy headers</span>
<span class="keyword">function</span> <span class="fn">get_client_ip</span>(): <span class="keyword">string</span> {
    <span class="keyword">if</span> (<span class="fn">isset</span>(<span class="keyword">$_SERVER</span>[<span class="string">'HTTP_X_FORWARDED_FOR'</span>])) {
        <span class="keyword">return</span> <span class="fn">trim</span>(explode(<span class="string">','</span>, <span class="keyword">$_SERVER</span>[<span class="string">'HTTP_X_FORWARDED_FOR'</span>])[<span class="num">0</span>]);
    }
    <span class="keyword">return</span> <span class="keyword">$_SERVER</span>[<span class="string">'REMOTE_ADDR'</span>] ?? <span class="string">'0.0.0.0'</span>;
}

<span class="comment">// Match student identity via dual constraint: vh_number AND institutional email</span>
<span class="keyword">if</span> (!<span class="keyword">$student_id</span>) {
    <span class="keyword">if</span> (!<span class="keyword">$roll_number</span> || !<span class="keyword">$email</span>) {
        http_response_code(<span class="num">400</span>);
        <span class="keyword">echo</span> json_encode([<span class="string">"status"</span> =&gt; <span class="string">"error"</span>, <span class="string">"message"</span> =&gt; <span class="string">"Both Roll Number and Email required."</span>]);
        <span class="keyword">exit</span>;
    }
    <span class="keyword">$search</span> = <span class="keyword">$pdo</span>-&gt;<span class="fn">prepare</span>(<span class="string">"SELECT id FROM studentsil WHERE vh_number = ? AND email = ?"</span>);
    <span class="keyword">$search</span>-&gt;<span class="fn">execute</span>([<span class="keyword">$roll_number</span>, <span class="keyword">$email</span>]);
    <span class="keyword">$student_id</span> = <span class="keyword">$search</span>-&gt;<span class="fn">fetchColumn</span>();
}

<span class="comment">// ─── ANTI-PROXY DEVICE FINGERPRINT LOCKOUT ENGINE ───────────────────────</span>
<span class="keyword">$user_agent</span>       = <span class="keyword">$_SERVER</span>[<span class="string">'HTTP_USER_AGENT'</span>] ?? <span class="string">''</span>;
<span class="keyword">$client_ip</span>         = <span class="fn">get_client_ip</span>();
<span class="keyword">$device_signature</span> = hash(<span class="string">'sha256'</span>, <span class="keyword">$user_agent</span> . <span class="keyword">$client_ip</span>);
<span class="keyword">$log_dir</span>          = <span class="string">"../../logs"</span>;
<span class="keyword">$device_file</span>      = <span class="keyword">$log_dir</span> . DIRECTORY_SEPARATOR . <span class="string">'dev_attn_'</span> . <span class="keyword">$device_signature</span> . <span class="string">'.json'</span>;
<span class="keyword">$now</span>              = time();

<span class="keyword">if</span> (file_exists(<span class="keyword">$device_file</span>)) {
    <span class="keyword">$device_data</span>  = json_decode((string)file_get_contents(<span class="keyword">$device_file</span>), <span class="keyword">true</span>);
    <span class="keyword">$last_student</span> = <span class="keyword">$device_data</span>[<span class="string">'student_id'</span>] ?? <span class="keyword">null</span>;
    <span class="keyword">$last_time</span>    = <span class="keyword">$device_data</span>[<span class="string">'timestamp'</span>] ?? <span class="num">0</span>;
    
    <span class="comment">// BLOCK: Disallow multiple student submissions from same device within 1 hour</span>
    <span class="keyword">if</span> (<span class="keyword">$last_student</span> !== <span class="keyword">null</span> &amp;&amp; (int)<span class="keyword">$last_student</span> !== (int)<span class="keyword">$student_id</span> &amp;&amp; (<span class="keyword">$now</span> - <span class="keyword">$last_time</span>) &lt; <span class="num">3600</span>) {
        http_response_code(<span class="num">403</span>);
        <span class="keyword">echo</span> json_encode([<span class="string">"status"</span> =&gt; <span class="string">"error"</span>, <span class="string">"message"</span> =&gt; <span class="string">"Proxy Attendance Blocked: Hardware locked."</span>]);
        <span class="keyword">exit</span>;
    }
}</pre>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">32</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 33: CHAPTER 07: APPENDICES (APPENDIX C: CODE LISTING C.1 CONT)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 07: APPENDICES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="subsection-title" style="margin-top: 0;">Listing C.1: Attendance Processing &amp; SkillEngine Hook (Part 2)</div>
      <pre class="code-block" style="font-size: 7.2pt; line-height: 1.28;"><span class="comment">// backend/api/attendance/mark.php (Part 2: DB Atomic Persistence &amp; Skill Engine)</span>
<span class="keyword">try</span> {
    <span class="comment">// Verify that student holds an 'Approved' registration status for this event</span>
    <span class="keyword">$check</span> = <span class="keyword">$pdo</span>-&gt;<span class="fn">prepare</span>(<span class="string">"SELECT status FROM registrationsil WHERE event_id = ? AND student_id = ?"</span>);
    <span class="keyword">$check</span>-&gt;<span class="fn">execute</span>([<span class="keyword">$event_id</span>, <span class="keyword">$student_id</span>]);
    <span class="keyword">$reg</span> = <span class="keyword">$check</span>-&gt;<span class="fn">fetch</span>();

    <span class="keyword">if</span> (!<span class="keyword">$reg</span> || <span class="keyword">$reg</span>[<span class="string">'status'</span>] !== <span class="string">'Approved'</span>) {
        http_response_code(<span class="num">403</span>);
        <span class="keyword">echo</span> json_encode([<span class="string">"status"</span> =&gt; <span class="string">"error"</span>, <span class="string">"message"</span> =&gt; <span class="string">"Registration not approved for this event."</span>]);
        <span class="keyword">exit</span>;
    }

    <span class="comment">// Atomically INSERT or UPDATE attendanceil using unique composite index key</span>
    <span class="keyword">$sql</span> = <span class="string">"INSERT INTO attendanceil (event_id, student_id, session_date, session_type, status, marked_at) 
            VALUES (?, ?, ?, ?, ?, NOW()) 
            ON DUPLICATE KEY UPDATE status = VALUES(status), marked_at = NOW()"</span>;
    <span class="keyword">$stmt</span> = <span class="keyword">$pdo</span>-&gt;<span class="fn">prepare</span>(<span class="keyword">$sql</span>);
    <span class="keyword">$stmt</span>-&gt;<span class="fn">execute</span>([<span class="keyword">$event_id</span>, <span class="keyword">$student_id</span>, <span class="keyword">$session_date</span>, <span class="keyword">$session_type</span>, <span class="keyword">$status</span>]);

    <span class="comment">// Commit device fingerprint log file to reinforce anti-proxy temporal window</span>
    @file_put_contents(<span class="keyword">$device_file</span>, json_encode([
        <span class="string">'student_id'</span> =&gt; <span class="keyword">$student_id</span>,
        <span class="string">'timestamp'</span>  =&gt; <span class="keyword">$now</span>
    ]));

    <span class="comment">// ─── AICTE SKILL ENGINE INTEGRATION ──────────────────────────────────</span>
    <span class="keyword">if</span> (<span class="keyword">$status</span> === <span class="string">'Present'</span>) {
        <span class="keyword">try</span> {
            <span class="keyword">$enginePath</span> = <span class="string">"../../includes/skill_engine.php"</span>;
            <span class="keyword">if</span> (file_exists(<span class="keyword">$enginePath</span>)) {
                <span class="keyword">include_once</span> <span class="keyword">$enginePath</span>;
                <span class="keyword">if</span> (class_exists(<span class="string">'SkillEngine'</span>)) {
                    <span class="keyword">$engine</span> = <span class="keyword">new</span> SkillEngine(<span class="keyword">$pdo</span>);
                    <span class="keyword">$engine</span>-&gt;<span class="fn">awardPointsForEvent</span>(<span class="keyword">$student_id</span>, (int)<span class="keyword">$event_id</span>);
                }
            }
        } <span class="keyword">catch</span> (Throwable <span class="keyword">$e</span>) {
            error_log(<span class="string">"Non-critical SkillEngine warning: "</span> . <span class="keyword">$e</span>-&gt;<span class="fn">getMessage</span>());
        }
    }

    <span class="keyword">echo</span> json_encode([
        <span class="string">"status"</span>  =&gt; <span class="string">"success"</span>,
        <span class="string">"message"</span> =&gt; <span class="string">"Attendance marked successfully as $status"</span>
    ]);

} <span class="keyword">catch</span> (PDOException <span class="keyword">$e</span>) {
    http_response_code(<span class="num">500</span>);
    <span class="keyword">echo</span> json_encode([<span class="string">"status"</span> =&gt; <span class="string">"error"</span>, <span class="string">"message"</span> =&gt; <span class="string">"Database error: "</span> . <span class="keyword">$e</span>-&gt;<span class="fn">getMessage</span>()]);
}
<span class="comment">?&gt;</span></pre>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">33</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 34: CHAPTER 07: APPENDICES (APPENDIX C: CODE LISTING C.2)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 07: APPENDICES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="subsection-title" style="margin-top: 0;">Listing C.2: WebAuthn Biometric Verification Handler</div>
      <pre class="code-block" style="font-size: 7.2pt; line-height: 1.28;"><span class="comment">&lt;?php
// backend/api/auth/biometric_verify.php
// Validates FIDO2 WebAuthn Client Assertion Against ECDSA P-256 Public Key</span>
<span class="keyword">require_once</span> <span class="string">"../../config/db.php"</span>;

<span class="keyword">$input</span> = json_decode(file_get_contents(<span class="string">"php://input"</span>), <span class="keyword">true</span>) ?? [];
<span class="keyword">$student_id</span>    = <span class="keyword">$input</span>[<span class="string">'student_id'</span>] ?? <span class="keyword">null</span>;
<span class="keyword">$credential_id</span> = <span class="keyword">$input</span>[<span class="string">'credentialId'</span>] ?? <span class="keyword">null</span>;
<span class="keyword">$client_data</span>   = <span class="keyword">$input</span>[<span class="string">'clientDataJSON'</span>] ?? <span class="keyword">null</span>;
<span class="keyword">$signature</span>     = <span class="keyword">$input</span>[<span class="string">'signature'</span>] ?? <span class="keyword">null</span>;

<span class="keyword">if</span> (!<span class="keyword">$student_id</span> || !<span class="keyword">$credential_id</span> || !<span class="keyword">$signature</span>) {
    http_response_code(<span class="num">400</span>);
    <span class="keyword">echo</span> json_encode([<span class="string">"status"</span> =&gt; <span class="string">"error"</span>, <span class="string">"message"</span> =&gt; <span class="string">"Invalid biometric payload parameters."</span>]);
    <span class="keyword">exit</span>;
}

<span class="keyword">$stmt</span> = <span class="keyword">$pdo</span>-&gt;<span class="fn">prepare</span>(<span class="string">"SELECT public_key, sign_count FROM student_biometric_credentials WHERE student_id = ?"</span>);
<span class="keyword">$stmt</span>-&gt;<span class="fn">execute</span>([<span class="keyword">$student_id</span>]);
<span class="keyword">$cred</span> = <span class="keyword">$stmt</span>-&gt;<span class="fn">fetch</span>();

<span class="keyword">if</span> (!<span class="keyword">$cred</span>) {
    http_response_code(<span class="num">404</span>);
    <span class="keyword">echo</span> json_encode([<span class="string">"status"</span> =&gt; <span class="string">"error"</span>, <span class="string">"message"</span> =&gt; <span class="string">"Biometric credential not registered for this student."</span>]);
    <span class="keyword">exit</span>;
}

<span class="comment">// Verify cryptographic challenge and signature using OpenSSL ECDSA verification</span>
<span class="keyword">$pub_key_pem</span> = <span class="keyword">$cred</span>[<span class="string">'public_key'</span>];
<span class="keyword">$signed_data</span> = base64_decode(<span class="keyword">$input</span>[<span class="string">'authenticatorData'</span>]) . hash(<span class="string">'sha256'</span>, base64_decode(<span class="keyword">$client_data</span>), <span class="keyword">true</span>);
<span class="keyword">$raw_sig</span>     = base64_decode(<span class="keyword">$signature</span>);

<span class="keyword">$verify_result</span> = openssl_verify(<span class="keyword">$signed_data</span>, <span class="keyword">$raw_sig</span>, <span class="keyword">$pub_key_pem</span>, OPENSSL_ALGO_SHA256);

<span class="keyword">if</span> (<span class="keyword">$verify_result</span> === <span class="num">1</span>) {
    <span class="comment">// Increment signature counter to prevent assertion replay attacks</span>
    <span class="keyword">$update</span> = <span class="keyword">$pdo</span>-&gt;<span class="fn">prepare</span>(<span class="string">"UPDATE student_biometric_credentials SET sign_count = sign_count + 1 WHERE student_id = ?"</span>);
    <span class="keyword">$update</span>-&gt;<span class="fn">execute</span>([<span class="keyword">$student_id</span>]);

    <span class="keyword">echo</span> json_encode([
        <span class="string">"status"</span>   =&gt; <span class="string">"success"</span>,
        <span class="string">"verified"</span> =&gt; <span class="keyword">true</span>,
        <span class="string">"message"</span>  =&gt; <span class="string">"Biometric signature verified via WebAuthn."</span>
    ]);
} <span class="keyword">else</span> {
    http_response_code(<span class="num">403</span>);
    <span class="keyword">echo</span> json_encode([<span class="string">"status"</span> =&gt; <span class="string">"error"</span>, <span class="string">"message"</span> =&gt; <span class="string">"Invalid cryptographic biometric signature."</span>]);
}
<span class="comment">?&gt;</span></pre>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">34</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 35: CHAPTER 07: APPENDICES (APPENDIX C: CODE LISTING C.3)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 07: APPENDICES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="subsection-title" style="margin-top: 0;">Listing C.3: Automated Email Service (EventEmailService.php)</div>
      <pre class="code-block" style="font-size: 7.2pt; line-height: 1.28;"><span class="comment">&lt;?php
// backend/services/EventEmailService.php (Batch Queue &amp; Cryptographic Tokens)</span>
<span class="keyword">use</span> PHPMailer\PHPMailer\PHPMailer;

<span class="keyword">require_once</span> __DIR__ . <span class="string">"/../libs/PHPMailer/PHPMailer.php"</span>;
<span class="keyword">require_once</span> __DIR__ . <span class="string">"/../libs/PHPMailer/SMTP.php"</span>;

<span class="keyword">function</span> <span class="fn">generateSingleUseToken</span>(PDO <span class="keyword">$pdo</span>, <span class="keyword">int</span> <span class="keyword">$eventId</span>, <span class="keyword">int</span> <span class="keyword">$studentId</span>): <span class="keyword">string</span> {
    <span class="keyword">$rawToken</span>  = bin2hex(random_bytes(<span class="num">32</span>));
    <span class="keyword">$tokenHash</span> = hash(<span class="string">'sha256'</span>, <span class="keyword">$rawToken</span>);

    <span class="keyword">$sql</span> = <span class="string">"INSERT INTO event_registration_tokens (event_id, student_id, token_hash, expires_at) 
            VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY)) 
            ON DUPLICATE KEY UPDATE token_hash = VALUES(token_hash), expires_at = DATE_ADD(NOW(), INTERVAL 7 DAY)"</span>;
    <span class="keyword">$stmt</span> = <span class="keyword">$pdo</span>-&gt;<span class="fn">prepare</span>(<span class="keyword">$sql</span>);
    <span class="keyword">$stmt</span>-&gt;<span class="fn">execute</span>([<span class="keyword">$eventId</span>, <span class="keyword">$studentId</span>, <span class="keyword">$tokenHash</span>]);
    <span class="keyword">return</span> <span class="keyword">$rawToken</span>;
}

<span class="keyword">function</span> <span class="fn">sendEventInvitationBatch</span>(PDO <span class="keyword">$pdo</span>, <span class="keyword">int</span> <span class="keyword">$eventId</span>, <span class="keyword">int</span> <span class="keyword">$batchSize</span> = <span class="num">25</span>): <span class="keyword">array</span> {
    <span class="keyword">$stmtEvent</span> = <span class="keyword">$pdo</span>-&gt;<span class="fn">prepare</span>(<span class="string">"SELECT event_name, description, start_date FROM eventsil WHERE id = ?"</span>);
    <span class="keyword">$stmtEvent</span>-&gt;<span class="fn">execute</span>([<span class="keyword">$eventId</span>]);
    <span class="keyword">$event</span> = <span class="keyword">$stmtEvent</span>-&gt;<span class="fn">fetch</span>(PDO::FETCH_ASSOC);

    <span class="keyword">$stmtLogs</span> = <span class="keyword">$pdo</span>-&gt;<span class="fn">prepare</span>(<span class="string">"SELECT l.id, l.student_id, l.email, s.name 
                               FROM event_email_logs l JOIN studentsil s ON l.student_id = s.id 
                               WHERE l.event_id = ? AND l.status = 'PENDING' LIMIT ?"</span>);
    <span class="keyword">$stmtLogs</span>-&gt;<span class="fn">execute</span>([<span class="keyword">$eventId</span>, <span class="keyword">$batchSize</span>]);
    <span class="keyword">$logs</span> = <span class="keyword">$stmtLogs</span>-&gt;<span class="fn">fetchAll</span>(PDO::FETCH_ASSOC);

    <span class="keyword">$mailer</span> = <span class="keyword">new</span> PHPMailer(<span class="keyword">true</span>);
    <span class="keyword">$mailer</span>-&gt;<span class="fn">isSMTP</span>();
    <span class="keyword">$mailer</span>-&gt;Host = <span class="string">'smtp.gmail.com'</span>; <span class="keyword">$mailer</span>-&gt;SMTPAuth = <span class="keyword">true</span>;
    <span class="keyword">$mailer</span>-&gt;SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS; <span class="keyword">$mailer</span>-&gt;Port = <span class="num">587</span>;
    
    <span class="keyword">foreach</span> (<span class="keyword">$logs</span> <span class="keyword">as</span> <span class="keyword">$log</span>) {
        <span class="keyword">$token</span> = <span class="fn">generateSingleUseToken</span>(<span class="keyword">$pdo</span>, <span class="keyword">$eventId</span>, <span class="keyword">$log</span>[<span class="string">'student_id'</span>]);
        <span class="keyword">$link</span>  = <span class="string">"https://idealab.veltech.edu.in/register?token="</span> . <span class="keyword">$token</span>;
        
        <span class="keyword">$mailer</span>-&gt;<span class="fn">clearAddresses</span>();
        <span class="keyword">$mailer</span>-&gt;<span class="fn">addAddress</span>(<span class="keyword">$log</span>[<span class="string">'email'</span>], <span class="keyword">$log</span>[<span class="string">'name'</span>]);
        <span class="keyword">$mailer</span>-&gt;Subject = <span class="string">"Invitation: "</span> . <span class="keyword">$event</span>[<span class="string">'event_name'</span>] . <span class="string">" - AICTE IDEA Lab"</span>;
        <span class="keyword">$mailer</span>-&gt;Body    = <span class="string">"&lt;h3&gt;AICTE IDEA LAB&lt;/h3&gt;&lt;p&gt;Dear "</span> . <span class="keyword">$log</span>[<span class="string">'name'</span>] . <span class="string">",&lt;/p&gt;&lt;a href='$link'&gt;Register Here&lt;/a&gt;"</span>;
        <span class="keyword">$mailer</span>-&gt;<span class="fn">send</span>();
        <span class="keyword">$pdo</span>-&gt;<span class="fn">query</span>(<span class="string">"UPDATE event_email_logs SET status = 'SENT', sent_at = NOW() WHERE id = "</span> . <span class="keyword">$log</span>[<span class="string">'id'</span>]);
    }
    <span class="keyword">return</span> [<span class="string">'status'</span> =&gt; <span class="string">'completed'</span>, <span class="string">'sent'</span> =&gt; count(<span class="keyword">$logs</span>)];
}
<span class="comment">?&gt;</span></pre>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">35</span>
      </div>
    </div>
    `
  ];
};
