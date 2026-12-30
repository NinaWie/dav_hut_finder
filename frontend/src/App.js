import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import MapComponent from './MapComponent';
import InputForm from './InputForm';
import { Dialog, Box, DialogTitle, DialogContent, DialogActions, Button, Typography } from '@mui/material';
import PrivacyPolicy from './PrivacyPolicy';

const getDefaultDates = () => {
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  const toISODate = (date) => date.toISOString().split("T")[0]; // 'YYYY-MM-DD'

  return {
    startDate: toISODate(today),
    endDate: toISODate(tomorrow),
  };
};


function App() {
  const [markers, setMarkers] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [filterByDate, setFilterByDate] = useState(false);
  const defaultDates = getDefaultDates();
  const [formData, setFormData] = useState({
    minAltitude: '0',
    maxAltitude: '4000',
    date: defaultDates.startDate,
    minSpaces: '1',
    startDate: defaultDates.startDate,
    endDate: defaultDates.endDate,
    minHutDistance: 5,
    maxHutDistance: 20,
    useBeelineDistance: false,
    minAscent: 0,
    maxAscent: 3000
  });
  const [loading, setLoading] = useState(false);
  const [tabIndex, setTabIndex] = useState(0);
  const [openInfoDialog, setOpenInfoDialog] = useState(false);
  const [openAboutDialog, setOpenAboutDialog] = useState(false);
  const [openPrivacyDialog, setOpenPrivacyDialog] = useState(false);

  const handleTabChange = (event, newValue) => {
    setTabIndex(newValue);
  };


  const fetchMarkers = useCallback((formData) => {
    console.log('Fetching markers with data: ', formData);

    // Prepare data for submission
    const dataToSubmit = { ...formData };
    if (!filterByDate) {
      delete dataToSubmit.date; // Only exclude date if checkbox is unchecked
    }

    console.log('Submitting to /api/submit:', dataToSubmit);

    fetch('/api/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(dataToSubmit)
    })
      .then((response) => {
        console.log('Response status:', response.status);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.text();
      })
      .then((text) => {
        console.log('Response text length:', text.length);
        try {
          const data = JSON.parse(text);
          console.log('Parsed data:', data);
          console.log('Number of markers:', data.markers?.length);
          if (data.status === 'success') {
            setMarkers(data.markers);
            console.log('Markers set successfully');
            // NOTE: clear polylines? setRoutes([]);
          }
        } catch (error) {
          console.error('JSON Parse Error:', error);
          console.error('Response text:', text);
          throw error;
        }
      })
      .catch((error) => {
        console.error('Error fetching markers:', error);
      });
  }, [filterByDate]);

  useEffect(() => {
    if (tabIndex === 0) {
      fetchMarkers(formData);
    }
  }, [formData, tabIndex, fetchMarkers]);

  const fetchMultiDayMarkers = (formData) => {
    setLoading(true);

    fetch('/api/multi_day', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.status === 'success') {
          setRoutes(data.routes);
          setMarkers(data.markers);
        }
      })
      .catch((error) => {
        console.error('Error fetching multi-day markers:', error);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleFormSubmit = (newFormData, newFilterByDate, actionType) => {
    if (actionType === 'multiDay') {
      fetchMultiDayMarkers(newFormData);
    } else {
      setFormData(newFormData);
      setFilterByDate(newFilterByDate); // Will trigger useEffect → fetchMarkers
      setRoutes([]);
    }
  };


  const downloadRoutesAsCSV = () => {
    if (!routes || routes.length === 0) return;

    // Determine number of days from first route
    const numDays = routes[0].coordinates.length;
    const numSegments = numDays - 1;

    // Create dynamic headers
    const headers = ['Route #', 'Huts'];
    for (let i = 1; i <= numSegments; i++) {
      headers.push(`Day ${i} Distance`);
      headers.push(`Day ${i} Ascent`);
      headers.push(`Day ${i} Descent`);
    }
    headers.push('Total Distance', 'Total Ascent');

    // Parse and process rows
    const rows = routes.map((route, index) => {
      const row = [index + 1, route.infos];

      // Parse distance values
      const distances = (route.distance || '')
        .split(',')
        .map(d => {
          const match = d.match(/[\d.]+/);
          return match ? parseFloat(match[0]) : 0;
        });

      // Parse ascent/descent values
      let ascents = [];
      let descents = [];
      if (route.ascent) {
        const ascentSegments = route.ascent.split(',');
        ascentSegments.forEach(segment => {
          const ascentMatch = segment.match(/\+(\d+)/);
          const descentMatch = segment.match(/-(\d+)/);
          ascents.push(ascentMatch ? parseInt(ascentMatch[1]) : 0);
          descents.push(descentMatch ? parseInt(descentMatch[1]) : 0);
        });
      } else {
        ascents = Array(numSegments).fill('N/A');
        descents = Array(numSegments).fill('N/A');
      }

      // Add per-day columns
      for (let i = 0; i < numSegments; i++) {
        row.push(distances[i] !== undefined ? distances[i] + ' km' : 'N/A');
        row.push(ascents[i] !== undefined && ascents[i] !== 'N/A' ? '+' + ascents[i] + 'm' : 'N/A');
        row.push(descents[i] !== undefined && descents[i] !== 'N/A' ? '-' + descents[i] + 'm' : 'N/A');
      }

      // Add totals
      const totalDistance = distances.reduce((sum, d) => sum + (d || 0), 0);
      const totalAscent = ascents.reduce((sum, a) => sum + (typeof a === 'number' ? a : 0), 0);
      row.push(totalDistance.toFixed(2) + ' km');
      row.push(totalAscent > 0 ? '+' + totalAscent + 'm' : 'N/A');

      return row;
    });

    // Combine headers and rows
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `multi-day-routes-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="App">
      <div className="container">
        <InputForm
          formData={formData}
          onSubmit={handleFormSubmit}
          filterByDate={filterByDate}
          loading={loading}
          tabIndex={tabIndex}
          handleTabChange={handleTabChange}
          routes={routes}
          downloadRoutesAsCSV={downloadRoutesAsCSV}
          onOpenInfo={() => setOpenInfoDialog(true)}
          onOpenAbout={() => setOpenAboutDialog(true)}
          onOpenPrivacy={() => setOpenPrivacyDialog(true)}
        />
        <Box className="map-wrapper">
          <MapComponent markers={markers} routes={routes} minSpaces={formData.minSpaces}/>
        </Box>
      </div>
      <Dialog open={openAboutDialog} onClose={() => setOpenAboutDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>About Alpmaniacs</DialogTitle>
        <DialogContent>
          <Typography paragraph>
            Alpmaniacs helps you plan trekking trips in the Alps. We regularly check hut availability on hut-reservation.org and bring the results together here.
          </Typography>
          <Typography paragraph>
            Use Single-Day to explore huts and filter by altitude, available spaces, and date. Use Multi-Day to find itineraries with hut availability across several days.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAboutDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openPrivacyDialog} onClose={() => setOpenPrivacyDialog(false)} maxWidth="md" fullWidth scroll="paper">
        <DialogTitle>Privacy policy</DialogTitle>
        <DialogContent dividers><PrivacyPolicy /></DialogContent>
        <DialogActions><Button onClick={() => setOpenPrivacyDialog(false)}>Close</Button></DialogActions>
      </Dialog>

      <Dialog open={openInfoDialog} onClose={() => setOpenInfoDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Multi-Day Route Planning - Info</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <Typography variant="body2">
              We filtered for huts within 20km beeline distance as candidate pairs for consecutive days of your hike.
            </Typography>
            <Typography variant="body2">
              We computed the distance between huts as the shortest distance in the graph of walking paths. Careful: this may contain glacier crossings or climbing paths that would require mountaineering skills!
            </Typography>
            <Typography variant="body2">
              Ascent and descent refer to the shortest-distance route using SRTM elevation data. Of course, there might be other longer routes with less ascent or descent depending on your preferences.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenInfoDialog(false)} color="primary">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default App;
