# VTHT AICTE IDEA Lab Portal

**[Visit the live portal](https://aicteidealab.velhightech.com/)** · [View sign-in options](https://aicteidealab.velhightech.com/login) · [Run the frontend locally](frontend/README.md)

Students at Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College use the portal to find IDEA Lab workshops, track applications and download certificates. Staff review registrations, record attendance by session and issue certificates to eligible participants.

## Explore without an account

1. Open the [college portal](https://aicteidealab.velhightech.com/) and select **Major Equipment** to browse three pages of lab equipment.
2. Select **Get Started** to see the institutional, school and public access options. Administrators have a separate sign-in.
3. Follow the links below to see how the signed-in screens work. Use a local environment for test registrations.

## From registration to certificate

The [React application](frontend/src/App.jsx) uses separate student and staff views. Each row pairs a screen with the PHP code behind it.

| Task | React screen | PHP implementation |
| --- | --- | --- |
| Find a workshop and apply | [Explore Events](frontend/src/pages/student/LiveEvents.jsx) | [List events](backend/api/events/list.php) and [register](backend/api/registrations/register.php) |
| Review applications in bulk | [Staff registrations](frontend/src/pages/admin/AdminRegistrations.jsx) | [Record decisions](backend/api/registrations/bulk_decision.php) |
| Check an application | [My Registrations](frontend/src/pages/student/MyRegistrations.jsx) | [Retrieve registration status](backend/api/registrations/my_registrations.php) |
| Record a session | [Attendance portal](frontend/src/pages/admin/AttendancePortal.jsx) | [Save attendance in batches](backend/api/attendance/save_batch.php) |
| Issue certificates | [Staff certificates](frontend/src/pages/admin/AdminCertificates.jsx) | [Check eligibility and generate certificates](backend/api/certificates/generate.php) |
| Download a certificate | [Student certificates](frontend/src/pages/student/Certificates.jsx) | [List certificates](backend/api/certificates/my_certificates.php) and [download a PDF](backend/api/certificates/download_single.php) |

## How the portal decides who gets a certificate

For a workshop with two recorded sessions, a student with an approved registration and two present marks still needs to submit feedback. The [event certificate generator](backend/api/certificates/generate.php) checks all three conditions, then looks for an existing certificate for that student and event.

```mermaid
flowchart TD
    A["Approved registration"] --> B{"Attendance covers all recorded sessions?"}
    B -->|No| C["Skip this participant"]
    B -->|Yes| D{"Feedback submitted?"}
    D -->|No| C
    D -->|Yes| E{"Certificate already on file?"}
    E -->|Yes| F["Count as existing"]
    E -->|No| G["Create a certificate record"]
```

The staff screen shows separate counts for new and existing certificates. The [local test case](frontend/README.md#check-certificate-eligibility-locally) walks through both the first run and a repeat run.

## Development

The client uses React 19 and Vite 8. PHP handles the API, MySQL stores the event records, and [Composer](backend/composer.json) manages the PDF libraries.

Start with the [frontend setup and checks](frontend/README.md). The [deployment guide](DEPLOYMENT_INSTRUCTIONS.md) covers the server and database. Use synthetic participants and a test mailbox for development. Keep real student records, credentials and issued certificates out of commits and screenshots.
