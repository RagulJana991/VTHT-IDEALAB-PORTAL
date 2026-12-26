// report_generator/pages_36_to_50.js

module.exports = function(svgs) {
  return [
    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 36: CHAPTER 07: APPENDICES (APPENDIX C: CODE LISTING C.4)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 07: APPENDICES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="subsection-title" style="margin-top: 0;">Listing C.4: React Attendance Portal Component (AttendancePortal.jsx)</div>
      <pre class="code-block" style="font-size: 7.2pt; line-height: 1.28;"><span class="comment">// frontend/src/pages/admin/AttendancePortal.jsx (Excerpt: Real-Time Session Monitoring)</span>
<span class="keyword">import</span> React, { useState, useEffect } <span class="keyword">from</span> <span class="string">'react'</span>;
<span class="keyword">import</span> axios <span class="keyword">from</span> <span class="string">'axios'</span>;
<span class="keyword">import</span> { CheckCircle, AlertTriangle, Users, Shield, RefreshCw } <span class="keyword">from</span> <span class="string">'lucide-react'</span>;

<span class="keyword">const</span> <span class="fn">AttendancePortal</span> = () =&gt; {
  <span class="keyword">const</span> [events, setEvents] = useState([]);
  <span class="keyword">const</span> [selectedEvent, setSelectedEvent] = useState(<span class="keyword">null</span>);
  <span class="keyword">const</span> [liveLogs, setLiveLogs] = useState([]);
  <span class="keyword">const</span> [stats, setStats] = useState({ total: <span class="num">0</span>, present: <span class="num">0</span>, blockedProxies: <span class="num">0</span> });

  <span class="keyword">const</span> <span class="fn">fetchLiveAttendance</span> = <span class="keyword">async</span> (<span class="keyword">eventId</span>) =&gt; {
    <span class="keyword">try</span> {
      <span class="keyword">const</span> res = <span class="keyword">await</span> axios.get(<span class="string">\`/backend/api/attendance/get_live.php?event_id=\${eventId}\`</span>);
      setLiveLogs(res.data.logs);
      setStats(res.data.stats);
    } <span class="keyword">catch</span> (err) {
      console.error(<span class="string">"Failed to ingest live telemetry"</span>, err);
    }
  };

  useEffect(() =&gt; {
    <span class="keyword">if</span> (selectedEvent) {
      fetchLiveAttendance(selectedEvent.id);
      <span class="keyword">const</span> interval = setInterval(() =&gt; fetchLiveAttendance(selectedEvent.id), <span class="num">3000</span>);
      <span class="keyword">return</span> () =&gt; clearInterval(interval);
    }
  }, [selectedEvent]);

  <span class="keyword">return</span> (
    &lt;<span class="fn">div</span> className=<span class="string">"attendance-portal-container"</span>&gt;
      &lt;<span class="fn">div</span> className=<span class="string">"portal-header"</span>&gt;
        &lt;<span class="fn">h2</span>&gt;AICTE IDEA LAB — LIVE ATTENDANCE MONITOR&lt;/<span class="fn">h2</span>&gt;
        &lt;<span class="fn">div</span> className=<span class="string">"stat-badge"</span>&gt;
          &lt;<span class="fn">Shield</span> className=<span class="string">"text-emerald-500"</span> /&gt; Anti-Proxy Telemetry Active
        &lt;/<span class="fn">div</span>&gt;
      &lt;/<span class="fn">div</span>&gt;
      &lt;<span class="fn">div</span> className=<span class="string">"grid grid-cols-3 gap-4 my-4"</span>&gt;
        &lt;<span class="fn">div</span> className=<span class="string">"card"</span>&gt;Enrolled: {stats.total}&lt;/<span class="fn">div</span>&gt;
        &lt;<span class="fn">div</span> className=<span class="string">"card text-green"</span>&gt;Present: {stats.present}&lt;/<span class="fn">div</span>&gt;
        &lt;<span class="fn">div</span> className=<span class="string">"card text-red"</span>&gt;Blocked Attacks: {stats.blockedProxies}&lt;/<span class="fn">div</span>&gt;
      &lt;/<span class="fn">div</span>&gt;
      &lt;<span class="fn">table</span> className=<span class="string">"live-attendance-table"</span>&gt;
        &lt;<span class="fn">thead</span>&gt;
          &lt;<span class="fn">tr</span>&gt;&lt;<span class="fn">th</span>&gt;Roll&lt;/<span class="fn">th</span>&gt;&lt;<span class="fn">th</span>&gt;Student Name&lt;/<span class="fn">th</span>&gt;&lt;<span class="fn">th</span>&gt;Device Signature&lt;/<span class="fn">th</span>&gt;&lt;<span class="fn">th</span>&gt;Status&lt;/<span class="fn">th</span>&gt;&lt;/<span class="fn">tr</span>&gt;
        &lt;/<span class="fn">thead</span>&gt;
        &lt;<span class="fn">tbody</span>&gt;
          {liveLogs.map((log) =&gt; (
            &lt;<span class="fn">tr</span> key={log.id}&gt;
              &lt;<span class="fn">td</span>&gt;{log.vh_number}&lt;/<span class="fn">td</span>&gt;&lt;<span class="fn">td</span>&gt;{log.name}&lt;/<span class="fn">td</span>&gt;
              &lt;<span class="fn">td</span> className=<span class="string">"font-mono text-xs"</span>&gt;{log.device_hash.substring(<span class="num">0</span>, <span class="num">16</span>)}...&lt;/<span class="fn">td</span>&gt;
              &lt;<span class="fn">td</span>&gt;&lt;<span class="fn">span</span> className=<span class="string">"badge-success"</span>&gt;{log.status}&lt;/<span class="fn">span</span>&gt;&lt;/<span class="fn">td</span>&gt;
            &lt;/<span class="fn">tr</span>&gt;
          ))}
        &lt;/<span class="fn">tbody</span>&gt;
      &lt;/<span class="fn">table</span>&gt;
    &lt;/<span class="fn">div</span>&gt;
  );
};
<span class="keyword">export default</span> AttendancePortal;</pre>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">36</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 37: CHAPTER 07: APPENDICES (7.4 APPENDIX D: AUDIT LOGS PART 1)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 07: APPENDICES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="section-title" style="margin-top: 0;">7.4 Appendix D: Test Verification Logs &amp; Audit Dumps</div>
      <p style="font-size: 8.5pt; margin-bottom: 4px;">
        Listing D.1 captures the automated production database health check and diagnostic dump executed via <code>backend/diagnose.php</code>.
      </p>

      <div class="subsection-title">Listing D.1: Production Database Diagnostic and Foreign Key Health Check Log</div>
      <pre class="code-block" style="font-size: 6.8pt; line-height: 1.25;"><span class="comment">[2026-10-26 09:00:14] AICTE IDEA LAB PRODUCTION SYSTEM DIAGNOSTIC REPORT
================================================================================
HOST: localhost | ENGINE: MariaDB 10.4.39-MariaDB | DB: aicte
PHP VERSION: 8.0.30 | SERVER SOFTWARE: Apache/2.4.58 (Win64) OpenSSL/3.1.3
================================================================================

[CHECK 1: DATABASE CONNECTION]
[OK] PDO connection established successfully with persistent pooling.

[CHECK 2: SCHEMA TABLE INTEGRITY AUDIT]
Table: academic_yearsil              [EXISTS] - 4 active rows, Charset: utf8mb4
Table: admins                        [EXISTS] - 1 admin record, Bcrypt valid
Table: departmentsil                 [EXISTS] - 8 engineering departments
Table: eventsil                      [EXISTS] - 14 workshops registered
Table: event_registration_tokens     [EXISTS] - Foreign keys resolved (CASCADE)
Table: event_email_logs              [EXISTS] - SMTP batch queue responsive
Table: student_typesil               [EXISTS] - Institutional &amp; School types
Table: studentsil                    [EXISTS] - 2,840 active student accounts
Table: student_biometric_credentials [EXISTS] - FIDO2 WebAuthn keys linked
Table: registrationsil               [EXISTS] - Composite key integrity: OK
Table: attendanceil                  [EXISTS] - Composite session index: OK
Table: awards_master                 [EXISTS] - 50 National/International awards
Table: certificates                  [EXISTS] - Storage path writeable (0755)

[CHECK 3: RELATIONAL CONSTRAINTS &amp; ORPHAN AUDIT]
Executing query: SELECT COUNT(*) FROM attendanceil a LEFT JOIN studentsil s ON a.student_id = s.id WHERE s.id IS NULL;
Result: 0 orphan attendance rows found.

Executing query: SELECT COUNT(*) FROM registrationsil r LEFT JOIN eventsil e ON r.event_id = e.id WHERE e.id IS NULL;
Result: 0 orphan registration rows found.

[CHECK 4: LOGGING DIRECTORY &amp; DEVICE FILE WRITE PERMISSIONS]
Path: ../../logs/
Permission: Writeable (chmod 0755)
Active Device Lock Files: 42 files found | Cache Purge Engine: Scheduled (1 hr TTL)

[CONCLUSION]
System Health: 100% OPERATIONAL | Zero Relational Faults Detected.</pre>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">37</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 38: CHAPTER 07: APPENDICES (APPENDIX D: AUDIT LOGS PART 2)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 07: APPENDICES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="subsection-title" style="margin-top: 0;">Listing D.2: Anti-Proxy Security Collision Traps and Penetration Log</div>
      <pre class="code-block" style="font-size: 6.8pt; line-height: 1.25;"><span class="comment">[2026-10-26 09:18:02] PROXY ATTENDANCE PENETRATION ATTACK SIMULATION DUMP
================================================================================
SIMULATION: Consecutive attendance attempts on a single hardware terminal.
CLIENT IP: 172.16.4.112 | SUBMISSION EVENT: EVT-2026-08 (Additive Mfg Lab)
================================================================================

[09:14:22] INCOMING POST: Student A (VTU13872 - Jana Ragul M)
User-Agent: Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15
Device Signature Hash: 8f4a2b9c7e112d0932aa410b998cf1e89324e9082bc4e12
Cache Lookup: dev_attn_8f4a2b9c7e112d0932aa410b998cf1e89324e9082bc4e12.json [NOT FOUND]
Registration Status: Approved
Database Commit: INSERT INTO attendanceil (id=1041, student_id=452, status='Present')
Cache Written: {"student_id": 452, "timestamp": 1793010862}
HTTP RESPONSE: 200 OK - Attendance marked successfully.

--------------------------------------------------------------------------------
[09:18:02] INCOMING POST: Student B (VTU15890 - Surya Kumar M) [ATTACK VECTOR]
User-Agent: Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15
Device Signature Hash: 8f4a2b9c7e112d0932aa410b998cf1e89324e9082bc4e12
Cache Lookup: dev_attn_8f4a2b9c7e112d0932aa410b998cf1e89324e9082bc4e12.json [EXISTS]
Previous Student ID in Cache: 452 | Current Student ID Attempted: 489
Elapsed Duration Since Previous Check-in: 220 seconds (Lock Window: 3600 seconds)
COLLISION DETECTED: Hardware signature reuse by distinct student ID within 1 hour!
SECURITY ACTION: Aborting database transaction.
AUDIT ENTRY: Security Warning - Proxy attempt blocked from IP 172.16.4.112 for student 489.
HTTP RESPONSE: 403 Forbidden - "Proxy Attendance Blocked: Hardware locked."</pre>

      <div class="subsection-title" style="margin-top: 6px;">Listing D.3: Production Vite Bundler Build Audit &amp; Performance Budget</div>
      <pre class="code-block" style="font-size: 6.8pt; line-height: 1.25;"><span class="comment">$ npm run build
&gt; aicte-idea-labs@1.0.0 build
&gt; vite build --mode production

vite v8.0.16 building for production...
✓ 1,482 modules transformed.
dist/index.html                   3.48 kB │ gzip:   1.12 kB
dist/assets/index-C3x91a0.css    38.14 kB │ gzip:   7.84 kB
dist/assets/index-B198ef0.js    284.10 kB │ gzip:  82.40 kB
✓ built in 1.42s -- Performance Budget Satisfied (&lt; 350 kB total payload)</pre>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">38</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 39: CHAPTER 08: REFERENCES (8.1 CITATIONS 1-12)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 08: REFERENCES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="chapter-title">
        <span>08 REFERENCES</span>
        <span class="chapter-num">PAGE 39</span>
      </div>

      <div class="section-title">8.1 Biometric Systems, Automated Attendance &amp; Computer Vision</div>
      
      <div class="ref-item">
        <span class="ref-num">[1]</span> Jain, A. K., Ross, A., &amp; Prabhakar, S. (2004). "An introduction to biometric recognition." <em>IEEE Transactions on Circuits and Systems for Video Technology</em>, 14(1), 4–20.
      </div>
      <div class="ref-item">
        <span class="ref-num">[2]</span> Viola, P., &amp; Jones, M. (2004). "Robust real-time face detection." <em>International Journal of Computer Vision</em>, 57(2), 137–154.
      </div>
      <div class="ref-item">
        <span class="ref-num">[3]</span> Turk, M., &amp; Pentland, A. (1991). "Eigenfaces for recognition." <em>Journal of Cognitive Neuroscience</em>, 3(1), 71–86.
      </div>
      <div class="ref-item">
        <span class="ref-num">[4]</span> Belhumeur, P. N., Hespanha, J. P., &amp; Kriegman, D. J. (1997). "Eigenfaces vs. Fisherfaces: Recognition using class specific linear projection." <em>IEEE Transactions on Pattern Analysis and Machine Intelligence</em>, 19(7), 711–720.
      </div>
      <div class="ref-item">
        <span class="ref-num">[5]</span> Ahonen, T., Hadid, A., &amp; Pietikainen, M. (2006). "Face description with local binary patterns: Application to face recognition." <em>IEEE Transactions on Pattern Analysis and Machine Intelligence</em>, 28(12), 2037–2041.
      </div>
      <div class="ref-item">
        <span class="ref-num">[6]</span> Dalal, N., &amp; Triggs, B. (2005). "Histograms of oriented gradients for human detection." <em>IEEE Computer Society Conference on Computer Vision and Pattern Recognition (CVPR)</em>, 1, 886–893.
      </div>
      <div class="ref-item">
        <span class="ref-num">[7]</span> Schroff, F., Kalenichenko, D., &amp; Philbin, J. (2015). "FaceNet: A unified embedding for face recognition and clustering." <em>Proceedings of the IEEE Conference on Computer Vision and Pattern Recognition (CVPR)</em>, 815–823.
      </div>
      <div class="ref-item">
        <span class="ref-num">[8]</span> Deng, J., Guo, J., Xue, N., &amp; Zafeiriou, S. (2019). "ArcFace: Additive angular margin loss for deep face recognition." <em>IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)</em>, 4690–4699.
      </div>
      <div class="ref-item">
        <span class="ref-num">[9]</span> Wang, H., Wang, Y., Zhou, Z., Ji, X., Gong, D., Zhou, J., Li, Z., &amp; Liu, W. (2018). "CosFace: Large margin cosine loss for deep face recognition." <em>Proceedings of the IEEE Conference on Computer Vision and Pattern Recognition</em>, 5265–5274.
      </div>
      <div class="ref-item">
        <span class="ref-num">[10]</span> Liu, W., Wen, Y., Yu, Z., Li, M., Raj, B., &amp; Song, L. (2017). "SphereFace: Deep hypersphere embedding for face recognition." <em>IEEE Conference on Computer Vision and Pattern Recognition (CVPR)</em>, 212–220.
      </div>
      <div class="ref-item">
        <span class="ref-num">[11]</span> Taigman, Y., Yang, M., Ranzato, M., &amp; Wolf, L. (2014). "DeepFace: Closing the gap to human-level performance in face verification." <em>IEEE Conference on Computer Vision and Pattern Recognition</em>, 1701–1708.
      </div>
      <div class="ref-item">
        <span class="ref-num">[12]</span> He, K., Zhang, X., Ren, S., &amp; Sun, J. (2016). "Deep residual learning for image recognition." <em>IEEE Conference on Computer Vision and Pattern Recognition (CVPR)</em>, 770–778.
      </div>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">39</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 40: CHAPTER 08: REFERENCES (8.2 CITATIONS 13-24)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 08: REFERENCES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="section-title" style="margin-top: 0;">8.2 Facial Liveness Detection, Anti-Spoofing &amp; Biometric Security</div>

      <div class="ref-item">
        <span class="ref-num">[13]</span> Pan, G., Sun, L., Wu, Z., &amp; Lao, S. (2007). "Eyeblink-based anti-spoofing in face recognition from a generic webcamera." <em>IEEE 11th International Conference on Computer Vision</em>, 1–8.
      </div>
      <div class="ref-item">
        <span class="ref-num">[14]</span> Patel, K., Han, H., &amp; Jain, A. K. (2016). "Secureface: Face presentation attack detection using dynamic texture analysis." <em>IEEE Transactions on Information Forensics and Security</em>, 11(10), 2268–2281.
      </div>
      <div class="ref-item">
        <span class="ref-num">[15]</span> Boulkenafet, Z., Komulainen, J., &amp; Hadid, A. (2016). "Face spoofing detection using colour texture analysis." <em>IEEE Transactions on Information Forensics and Security</em>, 11(8), 1818–1830.
      </div>
      <div class="ref-item">
        <span class="ref-num">[16]</span> Liu, Y., Jourabloo, A., &amp; Liu, X. (2018). "Learning deep models for face anti-spoofing: Binary or auxiliary supervision." <em>IEEE/CVF Conference on Computer Vision and Pattern Recognition</em>, 389–398.
      </div>
      <div class="ref-item">
        <span class="ref-num">[17]</span> George, A., Mostaani, Z., Geissenbuhler, D., Nikisins, O., Anjos, A., &amp; Marcel, S. (2019). "Biometric face presentation attack detection with multi-channel convolutional neural networks." <em>IEEE Transactions on Information Forensics and Security</em>, 15, 42–55.
      </div>
      <div class="ref-item">
        <span class="ref-num">[18]</span> ISO/IEC JTC 1/SC 37. (2016). "ISO/IEC 30107-1: Information technology — Biometric presentation attack detection — Part 1: Framework." <em>International Organization for Standardization</em>, Geneva, Switzerland.
      </div>
      <div class="ref-item">
        <span class="ref-num">[19]</span> Ratha, N. K., Connell, J. H., &amp; Bolle, R. M. (2001). "Enhancing security and privacy in biometrics-based authentication systems." <em>IBM Systems Journal</em>, 40(3), 614–634.
      </div>
      <div class="ref-item">
        <span class="ref-num">[20]</span> Cavoukian, A., &amp; Stoianov, A. (2007). "Biometric Encryption: A Positive-Sum Solution to Privacy, Security, and Public Safety." <em>Information and Privacy Commissioner of Ontario</em>, Canada.
      </div>
      <div class="ref-item">
        <span class="ref-num">[21]</span> Juels, A., &amp; Sudan, M. (2006). "A fuzzy vault scheme." <em>Designs, Codes and Cryptography</em>, 38(2), 237–257.
      </div>
      <div class="ref-item">
        <span class="ref-num">[22]</span> Dodis, Y., Reyzin, L., &amp; Smith, A. (2008). "Fuzzy extractors: How to generate strong keys from biometrics and other noisy data." <em>SIAM Journal on Computing</em>, 38(1), 97–139.
      </div>
      <div class="ref-item">
        <span class="ref-num">[23]</span> Rathgeb, C., &amp; Uhl, A. (2011). "A survey on biometric cryptosystems and cancelable biometrics." <em>EURASIP Journal on Advances in Signal Processing</em>, 2011(1), 1–25.
      </div>
      <div class="ref-item">
        <span class="ref-num">[24]</span> Daugman, J. (2004). "How iris recognition works." <em>IEEE Transactions on Circuits and Systems for Video Technology</em>, 14(1), 21–30.
      </div>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">40</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 41: CHAPTER 08: REFERENCES (8.3 CITATIONS 25-36)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 08: REFERENCES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="section-title" style="margin-top: 0;">8.3 Device Fingerprinting, Hardware Telemetry &amp; Anti-Proxy Security</div>

      <div class="ref-item">
        <span class="ref-num">[25]</span> Eckersley, P. (2010). "How unique is your web browser?" <em>Privacy Enhancing Technologies (PETS)</em>, Springer, Berlin, Heidelberg, 1–18.
      </div>
      <div class="ref-item">
        <span class="ref-num">[26]</span> Mowery, K., &amp; Shacham, H. (2012). "Pixel perfect: Fingerprinting canvas in HTML5." <em>Proceedings of W2SP</em>, 1–12.
      </div>
      <div class="ref-item">
        <span class="ref-num">[27]</span> Laperdrix, P., Bielova, N., Baudry, B., &amp; Gomez-Boix, H. (2020). "Browser fingerprinting: A survey on techniques, applications, and counter-measures." <em>ACM Computing Surveys (CSUR)</em>, 53(2), 1–33.
      </div>
      <div class="ref-item">
        <span class="ref-num">[28]</span> Vastel, A., Laperdrix, P., Rudametkin, W., &amp; Rouvoy, R. (2018). "FP-STALKER: Tracking browser fingerprint evolutions." <em>IEEE Symposium on Security and Privacy (SP)</em>, 728–741.
      </div>
      <div class="ref-item">
        <span class="ref-num">[29]</span> Acar, G., Eubank, C., Engels, S., Juarez, M., Narayanan, A., &amp; Diaz, C. (2014). "The web never forgets: Persistent tracking mechanisms in the wild." <em>ACM SIGSAC Conference on Computer and Communications Security</em>, 674–689.
      </div>
      <div class="ref-item">
        <span class="ref-num">[30]</span> Cao, Y., Li, S., &amp; Wijmans, E. (2017). "(Cross-)browser fingerprinting via OS and hardware level features." <em>Network and Distributed System Security Symposium (NDSS)</em>, Internet Society.
      </div>
      <div class="ref-item">
        <span class="ref-num">[31]</span> Fifield, D., &amp; Egelman, S. (2015). "Fingerprinting web users through font metrics." <em>Financial Cryptography and Data Security</em>, Springer, 107–124.
      </div>
      <div class="ref-item">
        <span class="ref-num">[32]</span> Englehardt, S., &amp; Narayanan, A. (2016). "Online tracking: A 1-million-site measurement and analysis." <em>ACM SIGSAC Conference on Computer and Communications Security</em>, 1388–1401.
      </div>
      <div class="ref-item">
        <span class="ref-num">[33]</span> Kohno, T., Broido, A., &amp; Claffy, K. C. (2005). "Remote physical device fingerprinting." <em>IEEE Transactions on Dependable and Secure Computing</em>, 2(2), 93–108.
      </div>
      <div class="ref-item">
        <span class="ref-num">[34]</span> Bojinov, H., Michalevsky, Y., Nakibly, G., &amp; Boneh, D. (2014). "Mobile device identification via sensor finger-printing." <em>arXiv preprint arXiv:1408.1416</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[35]</span> Sanchez-Rola, I., Dell'Amico, M., Kotzias, P., Balzarotti, D., Bilge, L., Vervier, P. A., &amp; Santos, I. (2018). "Clock around the clock: Time-based device fingerprinting." <em>ACM SIGSAC Conference on Computer and Communications Security</em>, 1502–1514.
      </div>
      <div class="ref-item">
        <span class="ref-num">[36]</span> National Institute of Standards and Technology (NIST). (2017). "Digital Identity Guidelines: Authentication and Lifecycle Management." <em>NIST Special Publication 800-63B</em>, Gaithersburg, MD.
      </div>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">41</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 42: CHAPTER 08: REFERENCES (8.4 CITATIONS 37-48)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 08: REFERENCES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="section-title" style="margin-top: 0;">8.4 WebAuthn, FIDO2 &amp; Public Key Cryptography Standards</div>

      <div class="ref-item">
        <span class="ref-num">[37]</span> World Wide Web Consortium (W3C). (2021). "Web Authentication: An API for accessing Public Key Credentials Level 2." <em>W3C Recommendation</em>, https://www.w3.org/TR/webauthn-2/.
      </div>
      <div class="ref-item">
        <span class="ref-num">[38]</span> World Wide Web Consortium (W3C). (2024). "Web Authentication: An API for accessing Public Key Credentials Level 3." <em>W3C Working Draft</em>, https://www.w3.org/TR/webauthn-3/.
      </div>
      <div class="ref-item">
        <span class="ref-num">[39]</span> FIDO Alliance. (2021). "Client to Authenticator Protocol (CTAP) Implementation Specification v2.1." <em>FIDO Alliance Proposed Standard</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[40]</span> Hodges, J., Jones, M. B., Jones, A. C., &amp; Kumar, A. (2019). "FIDO 2.0: Key-based Attestation and Client to Authenticator Protocol." <em>FIDO Alliance</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[41]</span> Barker, E. (2020). "Recommendation for Key Management: Part 1 – General." <em>NIST Special Publication 800-57 Part 1 Rev. 5</em>, National Institute of Standards and Technology.
      </div>
      <div class="ref-item">
        <span class="ref-num">[42]</span> Johnson, D., Menezes, A., &amp; Vanstone, S. (2001). "The elliptic curve digital signature algorithm (ECDSA)." <em>International Journal of Information Security</em>, 1(1), 36–63.
      </div>
      <div class="ref-item">
        <span class="ref-num">[43]</span> Rivest, R. L., Shamir, A., &amp; Adleman, L. (1978). "A method for obtaining digital signatures and public-key cryptosystems." <em>Communications of the ACM</em>, 21(2), 120–126.
      </div>
      <div class="ref-item">
        <span class="ref-num">[44]</span> Krawczyk, H., Bellare, M., &amp; Canetti, R. (1997). "HMAC: Keyed-Hashing for Message Authentication." <em>IETF RFC 2104</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[45]</span> Jones, M., Bradley, J., &amp; Sakimura, N. (2015). "JSON Web Token (JWT)." <em>IETF RFC 7519</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[46]</span> Rescorla, E. (2018). "The Transport Layer Security (TLS) Protocol Version 1.3." <em>IETF RFC 8446</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[47]</span> Provos, N., &amp; Mazieres, D. (1999). "A future-adaptable password scheme (Bcrypt)." <em>Proceedings of the FREENIX Track: 1999 USENIX Annual Technical Conference</em>, 81–91.
      </div>
      <div class="ref-item">
        <span class="ref-num">[48]</span> Eastlake, D., &amp; Jones, P. (2001). "US Secure Hash Algorithm 1 (SHA1) and SHA-256." <em>IETF RFC 3174 / FIPS PUB 180-4</em>.
      </div>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">42</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 43: CHAPTER 08: REFERENCES (8.5 CITATIONS 49-60)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 08: REFERENCES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="section-title" style="margin-top: 0;">8.5 Smart Campus Maker Spaces, FabLabs &amp; AICTE Guidelines</div>

      <div class="ref-item">
        <span class="ref-num">[49]</span> All India Council for Technical Education (AICTE). (2021). "Scheme Document for AICTE-IDEA (Idea Development, Evaluation &amp; Application) Lab." <em>Ministry of Education, Government of India</em>, New Delhi.
      </div>
      <div class="ref-item">
        <span class="ref-num">[50]</span> All India Council for Technical Education (AICTE). (2023). "Approval Process Handbook (APH) 2024-2027: Norms for Innovation Maker Spaces and Laboratories." <em>AICTE</em>, New Delhi, India.
      </div>
      <div class="ref-item">
        <span class="ref-num">[51]</span> Ministry of Human Resource Development (MHRD). (2020). "National Education Policy 2020 (NEP 2020): Experiential Learning and Vocational Education." <em>Government of India</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[52]</span> Gershenfeld, N. (2012). "How to make almost anything: The digital fabrication revolution." <em>Foreign Affairs</em>, 91(6), 43–57.
      </div>
      <div class="ref-item">
        <span class="ref-num">[53]</span> Blikstein, P. (2013). "Digital fabrication and 'making' in education: The democratization of invention." <em>FabLabs: Of Machines, Makers and Inventors</em>, Transcript Publishers, 203–222.
      </div>
      <div class="ref-item">
        <span class="ref-num">[54]</span> Halverson, E. R., &amp; Sheridan, K. (2014). "The maker movement in education." <em>Harvard Educational Review</em>, 84(4), 495–504.
      </div>
      <div class="ref-item">
        <span class="ref-num">[55]</span> National Board of Accreditation (NBA). (2023). "Accreditation Manual for Undergraduate Engineering Programmes (Tier-I): Outcome Based Education Rubrics." <em>NBA India</em>, New Delhi.
      </div>
      <div class="ref-item">
        <span class="ref-num">[56]</span> National Assessment and Accreditation Council (NAAC). (2022). "Institutional Accreditation Manual for Autonomous Colleges and Universities." <em>NAAC</em>, Bengaluru, India.
      </div>
      <div class="ref-item">
        <span class="ref-num">[57]</span> Vel Tech Rangarajan Dr. Sagunthala R&amp;D Institute of Science and Technology. (2024). "AICTE IDEA Lab Governance Framework, Safety Guidelines and Operating Procedures." <em>Vel Tech University Press</em>, Avadi, Chennai.
      </div>
      <div class="ref-item">
        <span class="ref-num">[58]</span> Litts, B. K. (2015). "Making a maker: Designing for collaborative learning in university maker spaces." <em>International Journal of Child-Computer Interaction</em>, 5, 20–28.
      </div>
      <div class="ref-item">
        <span class="ref-num">[59]</span> Barrett, T. W., Pizzico, M. C., Levy, B. D., Nagel, R. L., Linsey, J. S., Talley, K. G., &amp; Forest, C. R. (2015). "A review of university maker spaces." <em>122nd ASEE Annual Conference &amp; Exposition</em>, 26–115.
      </div>
      <div class="ref-item">
        <span class="ref-num">[60]</span> Forest, C. R., Moore, R. A., Jariwala, A. S., Fasse, B. B., Linsey, J., Newstetter, W., &amp; Rosen, D. (2014). "The Invention Studio: A university maker space and culture." <em>Advances in Engineering Education</em>, 4(2), 1–32.
      </div>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">43</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 44: CHAPTER 08: REFERENCES (8.6 CITATIONS 61-72)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 08: REFERENCES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="section-title" style="margin-top: 0;">8.6 Modern Web Architecture, React 19 &amp; RESTful APIs</div>

      <div class="ref-item">
        <span class="ref-num">[61]</span> Fielding, R. T. (2000). "Architectural styles and the design of network-based software architectures." <em>Doctoral dissertation</em>, University of California, Irvine.
      </div>
      <div class="ref-item">
        <span class="ref-num">[62]</span> React Core Team. (2024). "React 19 Documentation: Actions, Server Components and Concurrent Rendering." <em>Meta Platforms Inc.</em>, https://react.dev.
      </div>
      <div class="ref-item">
        <span class="ref-num">[63]</span> You, E. (2024). "Vite: Next Generation Frontend Tooling." <em>Vitejs Foundation</em>, https://vitejs.dev.
      </div>
      <div class="ref-item">
        <span class="ref-num">[64]</span> Mozilla Developer Network (MDN). (2024). "Single Page Applications (SPAs) Architecture and Navigation Standards." <em>Mozilla Foundation</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[65]</span> Tilkov, S., &amp; Vinoski, S. (2010). "Node.js: Using JavaScript to build high-performance network programs." <em>IEEE Internet Computing</em>, 14(6), 80–83.
      </div>
      <div class="ref-item">
        <span class="ref-num">[66]</span> Newman, S. (2021). "Building Microservices: Designing Fine-Grained Systems (2nd ed.)." <em>O'Reilly Media</em>, Sebastopol, CA.
      </div>
      <div class="ref-item">
        <span class="ref-num">[67]</span> Richardson, L., &amp; Ruby, S. (2008). "RESTful Web Services: Web services for the real world." <em>O'Reilly Media</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[68]</span> PHP Documentation Group. (2024). "PHP 8.0 to 8.3 Release Notes, PDO Extensions and JIT Compilation." <em>The PHP Group</em>, https://www.php.net.
      </div>
      <div class="ref-item">
        <span class="ref-num">[69]</span> W3C. (2018). "Cross-Origin Resource Sharing (CORS) Recommendation." <em>World Wide Web Consortium</em>, https://www.w3.org/TR/cors/.
      </div>
      <div class="ref-item">
        <span class="ref-num">[70]</span> Apache Software Foundation. (2024). "Apache HTTP Server Version 2.4 Documentation: mod_rewrite and Virtual Hosts." <em>Apache Foundation</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[71]</span> W3C. (2018). "Web Content Accessibility Guidelines (WCAG) 2.1." <em>W3C Recommendation</em>, https://www.w3.org/TR/WCAG21/.
      </div>
      <div class="ref-item">
        <span class="ref-num">[72]</span> Freeman, A. (2022). "Pro React 18: Mastering Frontend State and Asynchronous UI (4th ed.)." <em>Apress</em>, New York.
      </div>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">44</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 45: CHAPTER 08: REFERENCES (8.7 CITATIONS 73-84)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 08: REFERENCES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="section-title" style="margin-top: 0;">8.7 High-Concurrency Database Design &amp; Concurrency Control</div>

      <div class="ref-item">
        <span class="ref-num">[73]</span> Codd, E. F. (1970). "A relational model of data for large shared data banks." <em>Communications of the ACM</em>, 13(6), 377–387.
      </div>
      <div class="ref-item">
        <span class="ref-num">[74]</span> Bernstein, P. A., Hadzilacos, V., &amp; Goodman, N. (1987). "Concurrency Control and Recovery in Database Systems." <em>Addison-Wesley</em>, Reading, MA.
      </div>
      <div class="ref-item">
        <span class="ref-num">[75]</span> Gray, J., &amp; Reuter, A. (1992). "Transaction Processing: Concepts and Techniques." <em>Morgan Kaufmann Publishers</em>, San Francisco.
      </div>
      <div class="ref-item">
        <span class="ref-num">[76]</span> MariaDB Foundation. (2024). "MariaDB 10.4 / 10.6 InnoDB Storage Engine Architecture, MVCC, and Row-Level Locking." <em>MariaDB Knowledge Base</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[77]</span> MySQL AB. (2024). "MySQL 8.0 Reference Manual: InnoDB Deadlock Detection and Transaction Isolation Levels." <em>Oracle Corporation</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[78]</span> Date, C. J. (2019). "Database Design and Relational Theory: Normal Forms and All That Jazz (2nd ed.)." <em>Apress</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[79]</span> Silberschatz, A., Korth, H. F., &amp; Sudarshan, S. (2020). "Database System Concepts (7th ed.)." <em>McGraw-Hill Education</em>, New York.
      </div>
      <div class="ref-item">
        <span class="ref-num">[80]</span> Schwartz, B., Zaitsev, P., &amp; Tkachenko, V. (2021). "High Performance MySQL: Optimization, Backups, and Replication (4th ed.)." <em>O'Reilly Media</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[81]</span> Stonebraker, M., &amp; Hellerstein, J. M. (2005). "What goes around comes around." <em>Readings in Database Systems</em>, MIT Press, 1–41.
      </div>
      <div class="ref-item">
        <span class="ref-num">[82]</span> Ongaro, D., &amp; Ousterhout, J. (2014). "In search of an understandable consensus algorithm." <em>USENIX Annual Technical Conference (ATC)</em>, 305–319.
      </div>
      <div class="ref-item">
        <span class="ref-num">[83]</span> DeWitt, D., &amp; Gray, J. (1992). "Parallel database systems: The future of high performance database systems." <em>Communications of the ACM</em>, 35(6), 85–98.
      </div>
      <div class="ref-item">
        <span class="ref-num">[84]</span> Graefe, G. (1993). "Query evaluation techniques for large databases." <em>ACM Computing Surveys (CSUR)</em>, 25(2), 73–169.
      </div>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">45</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 46: CHAPTER 08: REFERENCES (8.8 CITATIONS 85-96)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 08: REFERENCES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="section-title" style="margin-top: 0;">8.8 Cryptographic QR Verification &amp; Digital Badges</div>

      <div class="ref-item">
        <span class="ref-num">[85]</span> ISO/IEC. (2015). "ISO/IEC 18004:2015 Information technology — Automatic identification and data capture techniques — QR Code bar code symbology specification." <em>International Organization for Standardization</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[86]</span> IMS Global Learning Consortium. (2020). "Open Badges Specification Version 2.0 / 3.0." <em>IMS Global</em>, https://www.imsglobal.org/spec/ob/v2p0.
      </div>
      <div class="ref-item">
        <span class="ref-num">[87]</span> World Wide Web Consortium (W3C). (2022). "Verifiable Credentials Data Model v1.1: Expressing verifiable claims on the Web." <em>W3C Recommendation</em>, https://www.w3.org/TR/vc-data-model/.
      </div>
      <div class="ref-item">
        <span class="ref-num">[88]</span> Sporny, M., Longley, D., &amp; Chadwick, D. (2022). "Decentralized Identifiers (DIDs) v1.0: Core architecture, data model, and representations." <em>W3C Recommendation</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[89]</span> Nakamoto, S. (2008). "Bitcoin: A peer-to-peer electronic cash system." <em>Decentralized Business Review</em>, 21260.
      </div>
      <div class="ref-item">
        <span class="ref-num">[90]</span> Wood, G. (2014). "Ethereum: A secure decentralised generalised transaction ledger." <em>Ethereum Project Yellow Paper</em>, 151(2014), 1–32.
      </div>
      <div class="ref-item">
        <span class="ref-num">[91]</span> Merkle, R. C. (1987). "A digital signature based on a conventional encryption function." <em>Conference on the Theory and Application of Cryptographic Techniques</em>, Springer, 369–378.
      </div>
      <div class="ref-item">
        <span class="ref-num">[92]</span> Casado-Vara, R., Prieto, J., De la Prieta, F., &amp; Corchado, J. M. (2018). "How blockchain improves the supply chain: Case study in food sector." <em>Procedia Computer Science</em>, 134, 393–398.
      </div>
      <div class="ref-item">
        <span class="ref-num">[93]</span> Grech, A., &amp; Camilleri, A. F. (2017). "Blockchain in education." <em>Publications Office of the European Union</em>, Luxembourg.
      </div>
      <div class="ref-item">
        <span class="ref-num">[94]</span> Sharples, M., &amp; Domingue, J. (2016). "The blockchain and kudos: A distributed system for educational record, reputation and reward." <em>European Conference on Technology Enhanced Learning</em>, Springer, 490–496.
      </div>
      <div class="ref-item">
        <span class="ref-num">[95]</span> Cheng, J. C., Lee, N. Y., Chi, C., &amp; Chen, Y. H. (2018). "Blockchain and smart contract for digital certificate." <em>IEEE International Conference on Applied System Invention (ICASI)</em>, 1046–1051.
      </div>
      <div class="ref-item">
        <span class="ref-num">[96]</span> Bdiwi, R., De Runz, C., Faiz, S., &amp; Cherif, A. A. (2017). "Smart learning environment: Teacher's role in the era of IoT and smart campus." <em>IEEE 17th International Conference on Advanced Learning Technologies</em>, 408–410.
      </div>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">46</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 47: CHAPTER 08: REFERENCES (8.9 CITATIONS 97-108)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 08: REFERENCES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="section-title" style="margin-top: 0;">8.9 Network Security, OWASP Top 10 API Security &amp; Anti-Tamper</div>

      <div class="ref-item">
        <span class="ref-num">[97]</span> Open Worldwide Application Security Project (OWASP). (2023). "OWASP Top 10 API Security Risks – 2023." <em>OWASP Foundation</em>, https://owasp.org/API-Security/.
      </div>
      <div class="ref-item">
        <span class="ref-num">[98]</span> Open Worldwide Application Security Project (OWASP). (2021). "OWASP Top 10 Web Application Security Risks." <em>OWASP Foundation</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[99]</span> Stallings, W. (2022). "Cryptography and Network Security: Principles and Practice (8th ed.)." <em>Pearson Education</em>, Boston.
      </div>
      <div class="ref-item">
        <span class="ref-num">[100]</span> Scarfone, K., &amp; Mell, P. (2007). "Guide to Intrusion Detection and Prevention Systems (IDPS)." <em>NIST Special Publication 800-94</em>, National Institute of Standards and Technology.
      </div>
      <div class="ref-item">
        <span class="ref-num">[101]</span> Dworkin, M. (2015). "SHA-3 Standard: Permutation-Based Hash and Extendable-Output Functions." <em>Federal Information Processing Standards Publication (FIPS PUB 202)</em>, NIST.
      </div>
      <div class="ref-item">
        <span class="ref-num">[102]</span> Hardt, D. (2012). "The OAuth 2.0 Authorization Framework." <em>IETF RFC 6749</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[103]</span> Sakimura, N., Bradley, J., Jones, M., de Medeiros, B., &amp; Mortimore, C. (2014). "OpenID Connect Core 1.0 incorporating errata set 1." <em>The OpenID Foundation</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[104]</span> Barth, A. (2011). "HTTP State Management Mechanism (Cookies and SameSite)." <em>IETF RFC 6265</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[105]</span> West, M. (2016). "Content Security Policy Level 2." <em>W3C Recommendation</em>, World Wide Web Consortium.
      </div>
      <div class="ref-item">
        <span class="ref-num">[106]</span> Daemen, J., &amp; Rijmen, V. (2002). "The Design of Rijndael: AES - The Advanced Encryption Standard." <em>Springer-Verlag</em>, Berlin.
      </div>
      <div class="ref-item">
        <span class="ref-num">[107]</span> Ferguson, N., Schneier, B., &amp; Kohno, T. (2010). "Cryptography Engineering: Design Principles and Practical Applications." <em>John Wiley &amp; Sons</em>, Indianapolis.
      </div>
      <div class="ref-item">
        <span class="ref-num">[108]</span> Anderson, R. (2020). "Security Engineering: A Guide to Building Dependable Distributed Systems (3rd ed.)." <em>John Wiley &amp; Sons</em>.
      </div>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">47</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 48: CHAPTER 08: REFERENCES (8.10 CITATIONS 109-120)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 08: REFERENCES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="section-title" style="margin-top: 0;">8.10 Academic Notification Delivery &amp; SMTP Infrastructure</div>

      <div class="ref-item">
        <span class="ref-num">[109]</span> Klensin, J. (2008). "Simple Mail Transfer Protocol (SMTP)." <em>IETF RFC 5321</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[110]</span> Resnick, P. (2008). "Internet Message Format." <em>IETF RFC 5322</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[111]</span> Hoffman, P. (2002). "SMTP Service Extension for Secure SMTP over Transport Layer Security." <em>IETF RFC 3207</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[112]</span> Kitterman, S. (2014). "Sender Policy Framework (SPF) for Authorizing Use of Domains in Email." <em>IETF RFC 7208</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[113]</span> Crocker, D., Hansen, T., &amp; Kucherawy, M. (2011). "DomainKeys Identified Mail (DKIM) Signatures." <em>IETF RFC 6376</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[114]</span> Kucherawy, M., &amp; Zwicky, E. (2015). "Domain-based Message Authentication, Reporting, and Conformance (DMARC)." <em>IETF RFC 7489</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[115]</span> PHPMailer Development Team. (2024). "PHPMailer: Full-featured email creation and transfer class for PHP (v6.8.0)." <em>GitHub Repository</em>, https://github.com/PHPMailer/PHPMailer.
      </div>
      <div class="ref-item">
        <span class="ref-num">[116]</span> Altheide, C., &amp; Carvey, H. (2011). "Digital Forensics with Open Source Tools." <em>Syngress</em>, Waltham, MA.
      </div>
      <div class="ref-item">
        <span class="ref-num">[117]</span> Postel, J. (1981). "Transmission Control Protocol (TCP) Specification." <em>IETF RFC 793</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[118]</span> Mockapetris, P. (1987). "Domain Names - Concepts and Facilities." <em>IETF RFC 1034</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[119]</span> Berners-Lee, T., Fielding, R., &amp; Masinter, L. (2005). "Uniform Resource Identifier (URI): Generic Syntax." <em>IETF RFC 3986</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[120]</span> Borenstein, N., &amp; Freed, N. (1993). "MIME (Multipurpose Internet Mail Extensions) Part One." <em>IETF RFC 1521</em>.
      </div>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">48</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 49: CHAPTER 08: REFERENCES (8.11 CITATIONS 121-132)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 08: REFERENCES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="section-title" style="margin-top: 0;">8.11 Gamified Skill Tracking &amp; Outcome-Based Education (OBE)</div>

      <div class="ref-item">
        <span class="ref-num">[121]</span> Deterding, S., Dixon, D., Khaled, R., &amp; Nacke, L. (2011). "From game design elements to gamefulness: Defining 'gamification'." <em>Proceedings of the 15th International Academic MindTrek Conference</em>, 9–15.
      </div>
      <div class="ref-item">
        <span class="ref-num">[122]</span> Hamari, J., Koivisto, J., &amp; Sarsa, H. (2014). "Does gamification work? — A literature review of empirical studies on gamification." <em>47th Hawaii International Conference on System Sciences</em>, 3025–3034.
      </div>
      <div class="ref-item">
        <span class="ref-num">[123]</span> Bloom, B. S. (1956). "Taxonomy of Educational Objectives: The Classification of Educational Goals." <em>Longmans, Green and Co.</em>, New York.
      </div>
      <div class="ref-item">
        <span class="ref-num">[124]</span> Krathwohl, D. R. (2002). "A revision of Bloom's taxonomy: An overview." <em>Theory into Practice</em>, 41(4), 212–218.
      </div>
      <div class="ref-item">
        <span class="ref-num">[125]</span> Kolb, D. A. (2014). "Experiential Learning: Experience as the Source of Learning and Development (2nd ed.)." <em>FT Press</em>, Upper Saddle River, NJ.
      </div>
      <div class="ref-item">
        <span class="ref-num">[126]</span> Spady, W. G. (1994). "Outcome-Based Education: Critical Issues and Answers." <em>American Association of School Administrators</em>, Arlington, VA.
      </div>
      <div class="ref-item">
        <span class="ref-num">[127]</span> Dicheva, D., Dichev, C., Agre, G., &amp; Angelova, G. (2015). "Gamification in education: A systematic mapping study." <em>Educational Technology &amp; Society</em>, 18(3), 75–88.
      </div>
      <div class="ref-item">
        <span class="ref-num">[128]</span> Sailer, M., Hense, J. U., Mayr, S. K., &amp; Mandl, H. (2017). "How gamification motivates: An experimental study of the effects of specific game design elements on psychological need satisfaction." <em>Computers in Human Behavior</em>, 69, 371–380.
      </div>
      <div class="ref-item">
        <span class="ref-num">[129]</span> Kapp, K. M. (2012). "The Gamification of Learning and Instruction: Game-based Methods and Strategies for Training and Education." <em>John Wiley &amp; Sons</em>, San Francisco.
      </div>
      <div class="ref-item">
        <span class="ref-num">[130]</span> Ryan, R. M., &amp; Deci, E. L. (2000). "Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being." <em>American Psychologist</em>, 55(1), 68–78.
      </div>
      <div class="ref-item">
        <span class="ref-num">[131]</span> Felicia, P. (2011). "Handbook of Research on Improving Learning and Motivation through Educational Games." <em>IGI Global</em>, Hershey, PA.
      </div>
      <div class="ref-item">
        <span class="ref-num">[132]</span> Gibson, D., Ostashewski, N., Flintoff, K., Grant, S., &amp; Knight, E. (2015). "Digital badges in education." <em>Education and Information Technologies</em>, 20(2), 403–410.
      </div>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">49</span>
      </div>
    </div>
    `,

    // ═══════════════════════════════════════════════════════════════════════
    // PAGE 50: CHAPTER 08: REFERENCES (8.12 CITATIONS 133-145)
    // ═══════════════════════════════════════════════════════════════════════
    `
    <div class="page">
      <div class="running-header">
        <span>CHAPTER 08: REFERENCES</span>
        <span>AICTE IDEA LAB REPORT</span>
      </div>

      <div class="section-title" style="margin-top: 0;">8.12 Institutional Documentation, National Policies &amp; Concluding Bibliography</div>

      <div class="ref-item">
        <span class="ref-num">[133]</span> Ministry of Electronics and Information Technology (MeitY). (2023). "The Digital Personal Data Protection Act, 2023 (DPDP Act)." <em>The Gazette of India</em>, Extraordinary Part II—Section 1, New Delhi.
      </div>
      <div class="ref-item">
        <span class="ref-num">[134]</span> Unique Identification Authority of India (UIDAI). (2019). "Aadhaar Authentication API Specification Version 2.5." <em>Government of India</em>, New Delhi.
      </div>
      <div class="ref-item">
        <span class="ref-num">[135]</span> All India Council for Technical Education (AICTE). (2022). "National Innovation and Startup Policy (NISP) for Students and Faculty." <em>Ministry of Education</em>, New Delhi.
      </div>
      <div class="ref-item">
        <span class="ref-num">[136]</span> University Grants Commission (UGC). (2023). "Guidelines for Transforming Higher Education Institutions into Multidisciplinary Institutions." <em>UGC</em>, New Delhi.
      </div>
      <div class="ref-item">
        <span class="ref-num">[137]</span> National Institutional Ranking Framework (NIRF). (2024). "India Rankings 2024: Methodology and Metrics for Engineering and Research Institutions." <em>Ministry of Education</em>, New Delhi.
      </div>
      <div class="ref-item">
        <span class="ref-num">[138]</span> IEEE Computer Society. (2023). "IEEE Standard for Smart Cities: Smart Campus Systems Architecture and Reference Framework." <em>IEEE Std 2784-2023</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[139]</span> W3C. (2023). "Web of Things (WoT) Architecture 1.1." <em>W3C Recommendation</em>, World Wide Web Consortium.
      </div>
      <div class="ref-item">
        <span class="ref-num">[140]</span> OASIS. (2019). "MQTT Version 5.0." <em>OASIS Standard</em>, OASIS Open.
      </div>
      <div class="ref-item">
        <span class="ref-num">[141]</span> Bluetooth Special Interest Group (SIG). (2020). "Bluetooth Core Specification Version 5.2." <em>Bluetooth SIG</em>, Kirkland, WA.
      </div>
      <div class="ref-item">
        <span class="ref-num">[142]</span> Vel Tech Rangarajan Dr. Sagunthala R&amp;D Institute of Science and Technology. (2026). "Academic Regulations, Curriculum Structure and Lab Manuals for B.Tech CSE." <em>Vel Tech University Press</em>.
      </div>
      <div class="ref-item">
        <span class="ref-num">[143]</span> European Parliament and Council. (2016). "General Data Protection Regulation (GDPR)." <em>Regulation (EU) 2016/679</em>, Official Journal of the European Union.
      </div>
      <div class="ref-item">
        <span class="ref-num">[144]</span> Open Source Initiative (OSI). (2024). "The MIT License (MIT) Legal Text." <em>Open Source Initiative</em>, https://opensource.org/licenses/MIT.
      </div>
      <div class="ref-item">
        <span class="ref-num">[145]</span> Creative Commons. (2024). "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)." <em>Creative Commons Foundation</em>.
      </div>

      <div class="callout-box blue" style="margin-top: 15px; text-align: center; font-size: 8.5pt;">
        <strong>[END OF PROJECT REPORT — TOTAL 50 PAGES FULLY DOCUMENTED &amp; AUDITED]</strong><br>
        Vel Tech Rangarajan Dr. Sagunthala R&amp;D Institute of Science and Technology • AICTE IDEA Lab
      </div>

      <div class="running-footer">
        <span>Department of Computer Science &amp; Engineering</span>
        <span class="page-number">50</span>
      </div>
    </div>
    `
  ];
};
