// Public browser configuration. Never put a Cloudinary API secret or service-account key here.
const batchFeast = {
  id: "batch-feast-2027",
  title: "Batch Feast 2027",
  date: "2027-01-03",
  venue: "Jahania Beach, Astarang",
  href: "Events/batchfeast2027.html"
};

export const config = {
  firebase: {
    apiKey: "AIzaSyCaDkENL8Ob_rU8E2LrtEdiusJ3drCoP2A",
    authDomain: "schoolmemories-ingenioux.firebaseapp.com",
    projectId: "schoolmemories-ingenioux",
    storageBucket: "schoolmemories-ingenioux.firebasestorage.app",
    messagingSenderId: "73698810305",
    appId: "1:73698810305:web:d010a1189eaf37a32a7740"
  },
  cloudinary: {
    cloudName: "fygvclvm",
    uploadPreset: "school_memories",
    folder: "Aishanyeswar Bidyapith"
  },
  eventTimeZone: "Asia/Kolkata",
  events: [batchFeast],
  eventDateLabel: new Intl.DateTimeFormat("en-GB", {
    day: "2-digit", month: "long", year: "numeric", timeZone: "UTC"
  }).format(new Date(batchFeast.date + "T00:00:00Z")),
  organizerContact: "" // Optional public organizer contact (email or phone).
};
