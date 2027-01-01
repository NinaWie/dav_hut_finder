import React, { useRef, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
// Fix Leaflet marker icons not displaying correctly in React apps
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix for missing default icon issue in Leaflet
let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow
});

L.Marker.prototype.options.icon = DefaultIcon;

const getMarkerColor = (placesAvail, minSpaces, status) => {
  if (placesAvail == null) return 'blue';      // Availability was not requested
  if (status === 'no_calendar' || status === 'not_bookable' || status === 'unknown') return 'grey';
  if (placesAvail < 0) return 'grey';         // No data or unknown availability
  const minimum = Number(minSpaces);
  if (placesAvail >= minimum + 5) return 'green';
  if (placesAvail >= minimum) return 'orange';
  return 'red';
};

const getAvailabilityLabel = (marker) => {
  switch (marker.availability_status) {
    case 'no_calendar': return 'No calendar found on hut-reservation.org';
    case 'not_bookable': return 'Not bookable online for this date (--)';
    case 'booked_out': return 'Booked out (0 beds available)';
    case 'unknown': return 'Availability unknown';
    case 'available': return `${marker.places_avail} beds available`;
    default: return marker.places_avail < 0 ? 'Availability unknown' : `${marker.places_avail} beds available`;
  }
};

const createCustomMarker = (color) => {
  return new L.Icon({
      iconUrl: `/markers/marker-icon-${color}.png`,
      iconSize: [25, 41],  // Default Leaflet marker size
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowUrl: markerShadow,
      shadowSize: [41, 41]
  });
};


const MapComponent = ({ markers, routes, minSpaces }) => {
  const minimum = Number(minSpaces);
  const hasAvailability = markers.some(marker => marker.places_avail != null);
  const legendItems = hasAvailability
    ? [
        { color: 'green', label: `${minimum + 5}+ beds available` },
        { color: 'orange', label: `${minimum}–${minimum + 4} beds available` },
        { color: 'red', label: minimum > 1 ? `Fewer than ${minimum} beds` : 'Booked out' },
        { color: 'grey', label: 'Not bookable' },
      ]
    : [{ color: 'blue', label: 'Availability not checked' }];

  // Store refs to all polylines so we can update their styles
  const polylineRefs = useRef([]);

  // Clean up refs when routes change
  useEffect(() => {
    polylineRefs.current = [];
  }, [routes]);

  const handleRouteMouseOver = (index) => {
    // Bring this route to the front and make it thicker
    if (polylineRefs.current[index]) {
      polylineRefs.current[index].bringToFront();
      polylineRefs.current[index].setStyle({ weight: 13 });
    }
  };

  const handleRouteMouseOut = () => {
    // Reset all to normal weight
    polylineRefs.current.forEach((ref) => {
      if (ref) {
        ref.setStyle({ weight: 5 });
      }
    });
  };

  return (
    <>
    <MapContainer center={[46.5, 10.5]} zoom={8} style={{ height: '100%', width: '100%' }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />

      {markers.map((marker) => {
          const markerColor = getMarkerColor(marker.places_avail, minSpaces, marker.availability_status);
          const customIcon = createCustomMarker(markerColor);

          return (
              <Marker
                  key={marker.id}
                  position={[marker.latitude, marker.longitude]}
                  icon={customIcon}  // Use custom pin-style icon
              >
                  <Popup>
                      Hütte: {marker.name}
                      <br />
                      Höhe: {marker.altitude} meters
                      <br />
                      Verein: {marker.verein}
                      {marker.places_avail !== undefined && (
                          <>
                              <br />
                              Availability: {getAvailabilityLabel(marker)}
                          </>
                      )}
                      {marker.link && (
                          <>
                              <br />
                              <a
                                  href={marker.link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{ color: 'blue', textDecoration: 'underline' }}
                              >
                                  {marker.availability_status === 'available' ? 'Book here' : 'View hut reservation page'}
                              </a>
                          </>
                      )}

                  </Popup>
              </Marker>
          );
      })}

      {routes.map((route, index) => (
        <Polyline
          key={index}
          positions={route.coordinates}
          color="black"
          weight={5}
          opacity={1}
          eventHandlers={{
            mouseover: (e) => {
              // Store reference and update styles
              polylineRefs.current[index] = e.target;
              handleRouteMouseOver(index);
              const ascentLine = route.ascent ? `<br/>Ascent/Descent: ${route.ascent}` : '';
              e.target.bindPopup(`<b>${route.infos}</b><br/>Distance: ${route.distance}${ascentLine}`).openPopup();
            },
            mouseout: (e) => {
              handleRouteMouseOut();
              e.target.closePopup();
            },
          }}
        />
      ))}


    </MapContainer>
    {markers.length > 0 && (
      <aside className="map-legend" aria-label="Map pin colors">
        {legendItems.map(({ color, label }) => (
          <div className="map-legend-item" key={color}>
            <img src={`/markers/marker-icon-${color}.png`} alt="" />
            <span>{label}</span>
          </div>
        ))}
      </aside>
    )}
    </>
  );
};

export default MapComponent;
