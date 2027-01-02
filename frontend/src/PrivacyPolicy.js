import React from 'react';
import { Link, Typography } from '@mui/material';

const PrivacyPolicy = () => (
  <div>
    <Typography variant="h6" gutterBottom>Controller and contact</Typography>
    <Typography paragraph>
      Nina Wiedemann<br />
      Möhrlistrasse 62<br />
      8006 Zürich, Switzerland<br />
      <Link href="mailto:ninawiedemann999@gmail.com">ninawiedemann999@gmail.com</Link>
    </Typography>

    <Typography variant="h6" gutterBottom>Using this website</Typography>
    <Typography paragraph>
      When you visit alpmaniacs.de, your browser sends technical information such as your IP address,
      requested pages, time of access, and browser information to the Apache and Gunicorn web servers
      hosted on our server rented from netcup GmbH. The alpmaniacs.de domain is administered through
      checkdomain; checkdomain does not host this website.
      This is needed to deliver the site and maintain its security (Art. 6(1)(f) GDPR, where applicable).
      Apache and Gunicorn access and error logs are deleted after 14 days.
    </Typography>

    <Typography variant="h6" gutterBottom>Hut searches</Typography>
    <Typography paragraph>
      Your selected dates and hut filters are sent to our server to return hut and route results.
      The site does not require an account. Hut availability is gathered separately from
      hut-reservation.org; opening a booking link takes you to that service, where its own privacy
      information applies. The application does not save individual searches to its database.
      Server access logs may record that a search endpoint was requested; those entries are covered
      by the 14-day retention period above.
    </Typography>

    <Typography variant="h6" gutterBottom>Contact by email</Typography>
    <Typography paragraph>
      If you email us, we use your address and message to answer you. Email is handled through Gmail,
      a Google service. Google's processing is described in its{' '}
      <Link href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
        privacy policy
      </Link>. We retain correspondence for as long as needed to handle your request or meet legal
      obligations (Art. 6(1)(f) GDPR, where applicable).
    </Typography>

    <Typography variant="h6" gutterBottom>Map tiles</Typography>
    <Typography paragraph>
      The map loads tiles from OpenStreetMap Foundation servers. Your browser contacts those servers
      directly, which discloses your IP address and technical request information to them. See the{' '}
      <Link href="https://osmfoundation.org/wiki/Privacy_Policy" target="_blank" rel="noopener noreferrer">
        OpenStreetMap Foundation privacy policy
      </Link>. The map is loaded to provide the site's core planning function (Art. 6(1)(f) GDPR,
      where applicable).
    </Typography>

    <Typography variant="h6" gutterBottom>Your rights</Typography>
    <Typography paragraph>
      You may request information about your personal data and, where applicable, correction or
      deletion under Swiss data protection law. Where the GDPR applies, you may also request access,
      correction, erasure, restriction of processing, and data portability, and object to processing
      based on legitimate interests. You may complain to a competent data protection authority.
      Contact the controller above to exercise these rights.
    </Typography>
  </div>
);

export default PrivacyPolicy;
