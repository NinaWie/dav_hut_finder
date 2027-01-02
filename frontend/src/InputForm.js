import React, { useState, useEffect } from 'react';
import {
  Slider,
  Typography,
  TextField,
  Button,
  Box,
  Tabs,
  Tab,
  CircularProgress,
  IconButton,
  Menu,
  MenuItem,
  useMediaQuery,
  useTheme
} from '@mui/material';
import './InputForm.css';
import { EmojiPeople as EmojiPeopleIcon, ExpandLess, ExpandMore, Info as InfoIcon, Menu as MenuIcon } from '@mui/icons-material';
import { Collapse, FormControlLabel, Checkbox, Tooltip } from '@mui/material';


const InputForm = ({ formData, onSubmit, loading, tabIndex, handleTabChange, routes = [], downloadRoutesAsCSV, onOpenInfo, onOpenAbout, onOpenPrivacy }) => {
  const [localFormData, setLocalFormData] = useState(formData);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isNarrowMobile = useMediaQuery('(max-width:360px)');
  const [expanded, setExpanded] = useState(true);
  const [menuAnchorEl, setMenuAnchorEl] = useState(null);

  useEffect(() => {
    setLocalFormData(formData);
  }, [formData]);

  useEffect(() => {
    setLocalFormData(prev => prev.startDate && (!prev.endDate || prev.endDate < prev.startDate)
      ? { ...prev, endDate: prev.startDate }
      : prev);
  }, [localFormData.startDate, localFormData.endDate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLocalFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSliderChange = (e, newValue, name) => {
    const [min, max] = newValue;
    setLocalFormData(prev => ({
      ...prev,
      ...(name === 'altitudeRange' ? { minAltitude: min, maxAltitude: max } : {}),
      ...(name === 'hutDistanceRange' ? { minHutDistance: min, maxHutDistance: max } : {}),
      ...(name === 'ascentRange' ? { minAscent: min, maxAscent: max } : {})
    }));
  };

  const maxHutDistanceLimit = localFormData.useBeelineDistance ? 20 : 40;

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setLocalFormData(prev => {
      const next = { ...prev, [name]: checked };
      if (name === 'useBeelineDistance') {
        const limit = checked ? 20 : 40;
        next.minHutDistance = Math.min(Number(prev.minHutDistance), limit);
        next.maxHutDistance = Math.min(Number(prev.maxHutDistance), limit);
      }
      return next;
    });
  };

  const handleSubmit = (e) => {
    if (!isDateRangeValid()) {
      // Optionally show an alert/snackbar
      return;
    }
    e.preventDefault();
    const dataToSubmit = { ...localFormData };
    if (!dataToSubmit.date) delete dataToSubmit.date;
    const action = e.nativeEvent.submitter?.value;
    const filterByDate = Boolean(dataToSubmit.date);
    onSubmit(dataToSubmit, filterByDate, action === 'multiDay' ? 'multiDay' : 'applyFilters');
  };

  const isDateRangeValid = () => {
    const { startDate, endDate } = localFormData;

    if (!startDate || !endDate) return false;

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start) || isNaN(end)) return false;

    // At least one day apart
    return start < end;
  };

  const showError = localFormData.startDate && localFormData.endDate && !isDateRangeValid();


  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      width={isMobile ? '95%' : '100%'}
      display="flex"
      flexDirection="column"
      alignItems="center"
      p={isMobile ? 1 : 2}
      sx={{ boxSizing: 'border-box', fontSize: isMobile ? '0.875rem' : '1rem' }}
    >
      {/* Keep navigation and site links in one row. */}
      <Box
        className="form-toolbar"
        display={isNarrowMobile ? 'grid' : 'flex'}
        justifyContent={isMobile ? 'space-between' : 'center'}
        alignItems="center"
        position="relative"
        width="100%"
        mb={1}
        sx={{ gridTemplateColumns: isNarrowMobile ? '1fr auto' : undefined }}
      >
        <Typography component="h1" variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, position: isMobile ? 'static' : 'absolute', left: 0, m: 0, fontSize: isMobile ? '1rem' : '1.25rem', fontWeight: 700, whiteSpace: 'nowrap', gridColumn: isNarrowMobile ? 1 : undefined, gridRow: isNarrowMobile ? 1 : undefined }}>
          <EmojiPeopleIcon sx={{ fontSize: isMobile ? 20 : 26 }} aria-hidden="true" />
          Alpmaniacs
        </Typography>
        <Box display="flex" alignItems="center" sx={{ minWidth: 0, gridColumn: isNarrowMobile ? '1 / -1' : undefined, gridRow: isNarrowMobile ? 2 : undefined, justifySelf: isNarrowMobile ? 'center' : undefined }}>
          <Tabs
            value={tabIndex}
            onChange={handleTabChange}
            textColor="primary"
            indicatorColor="primary"
            sx={{ bgcolor: 'background.paper', minHeight: isMobile ? 32 : 48 }}
          >
            <Tab label="Single-Day" sx={{ minWidth: isMobile ? 72 : 120, minHeight: isMobile ? 32 : 48, px: isMobile ? 0.5 : 2, fontSize: isMobile ? '0.7rem' : undefined }} />
            <Tab label="Multi-Day" sx={{ minWidth: isMobile ? 72 : 120, minHeight: isMobile ? 32 : 48, px: isMobile ? 0.5 : 2, fontSize: isMobile ? '0.7rem' : undefined }} />
          </Tabs>
          <Tooltip title={expanded ? 'Collapse filters' : 'Expand filters'}>
            <IconButton type="button" onClick={() => setExpanded(prev => !prev)} aria-label={expanded ? 'Collapse filters' : 'Expand filters'} size="small">
              {expanded ? <ExpandLess /> : <ExpandMore />}
            </IconButton>
          </Tooltip>
        </Box>
        {isMobile ? (
          <IconButton type="button" size="small" aria-label="Open menu" aria-controls={menuAnchorEl ? 'site-menu' : undefined} aria-haspopup="true" onClick={event => setMenuAnchorEl(event.currentTarget)} sx={{ gridColumn: isNarrowMobile ? 2 : undefined, gridRow: isNarrowMobile ? 1 : undefined, justifySelf: isNarrowMobile ? 'end' : undefined }}>
            <MenuIcon />
          </IconButton>
        ) : (
          <Box display="flex" alignItems="center" sx={{ position: 'absolute', right: 0 }}>
            <Button type="button" onClick={onOpenAbout} size="small">About</Button>
            <Button type="button" onClick={onOpenPrivacy} size="small">Privacy</Button>
          </Box>
        )}
        <Menu id="site-menu" anchorEl={menuAnchorEl} open={Boolean(menuAnchorEl)} onClose={() => setMenuAnchorEl(null)}>
          <MenuItem onClick={() => { setMenuAnchorEl(null); onOpenAbout(); }}>About</MenuItem>
          <MenuItem onClick={() => { setMenuAnchorEl(null); onOpenPrivacy(); }}>Privacy</MenuItem>
        </Menu>
      </Box>
      <Collapse in={expanded} timeout="auto" unmountOnExit>

        {/* Single-Day Tab */}
        {tabIndex === 0 && (
          <Box width="100%" display="flex" justifyContent="center" p={isMobile ? 1 : 2}>
            <Box width="100%" maxWidth={isMobile ? '90%' : 600}>
              <Typography gutterBottom align="center">
                Hut altitude: {localFormData.minAltitude} m - {localFormData.maxAltitude} m
              </Typography>
              <Slider
                value={[parseFloat(localFormData.minAltitude) || 0, parseFloat(localFormData.maxAltitude) || 4000]}
                onChange={(e, v) => handleSliderChange(e, v, 'altitudeRange')}
                valueLabelDisplay="auto"
                min={0}
                max={4000}
                step={10}
              />
              <Box display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={2} mt={2}>
                <TextField
                  fullWidth
                  label="Minimal Spaces"
                  type="number"
                  name="minSpaces"
                  value={localFormData.minSpaces}
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true }}
                  size="small"
                />
                <TextField
                  fullWidth
                  label="Date"
                  type="date"
                  name="date"
                  value={localFormData.date}
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true }}
                  size="small"
                />
              </Box>
              <Box textAlign="center" mt={2}>
                <Button
                  type="submit"
                  value="applyFilters"
                  variant="contained"
                  size={isMobile ? 'small' : 'medium'}
                >
                  Apply Filters
                </Button>
              </Box>
            </Box>
          </Box>
        )}

        {/* Multi-Day Tab */}
        {tabIndex === 1 && (
          <Box width="100%" display="flex" justifyContent="center" p={isMobile ? 1 : 2}>
            <Box
              width="100%"
              maxWidth={isMobile ? '90%' : 900}
              display="flex"
              flexDirection={{ xs: 'column', sm: 'row' }}
              gap={isMobile ? 1 : 4}
            >
              <Box flex={1} display="flex" flexDirection="column" gap={2}>
                <TextField
                  fullWidth
                  label="Start Date"
                  type="date"
                  name="startDate"
                  value={localFormData.startDate}
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true }}
                  size="small"
                />
                <TextField
                  fullWidth
                  label="End Date"
                  type="date"
                  name="endDate"
                  value={localFormData.endDate}
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true }}
                  size="small"
                  error={showError}
                  helperText={showError ? "Start date must be before end date" : ""}
                />
                <TextField
                  fullWidth
                  label="Minimal Spaces"
                  type="number"
                  name="minSpaces"
                  value={localFormData.minSpaces}
                  onChange={handleChange}
                  size="small"
                />
                <Box className="multi-day-actions" sx={{ display: 'flex', gap: 0.5, justifyContent: 'center', alignItems: 'center', flexWrap: 'nowrap' }}>
                  <Button
                    type="submit"
                    value="multiDay"
                    variant="contained"
                    disabled={!isDateRangeValid() || loading}
                    startIcon={loading ? <CircularProgress size={isMobile ? 16 : 20} /> : null}
                    size="small"
                    sx={{ whiteSpace: 'nowrap', px: isMobile ? 1 : 1.5 }}
                  >
                    Find Multi-Day Options
                  </Button>
                  <Tooltip title="Information about calculation methods">
                    <Button
                      variant="outlined"
                      onClick={onOpenInfo}
                      size="small"
                      sx={{ minWidth: '40px', padding: '8px' }}
                    >
                      <InfoIcon fontSize="small" />
                    </Button>
                  </Tooltip>
                </Box>
              </Box>
              <Box flex={1}>
                <Typography align="center" variant="body2">
                  Hut altitude: {localFormData.minAltitude} m - {localFormData.maxAltitude} m
                </Typography>
                <Slider
                  value={[parseFloat(localFormData.minAltitude) || 0, parseFloat(localFormData.maxAltitude) || 4000]}
                  onChange={(e, v) => handleSliderChange(e, v, 'altitudeRange')}
                  valueLabelDisplay="auto"
                  size="small"
                  min={0}
                  max={4000}
                  step={10}
                />
                <Typography align="center" variant="body2">
                  Distance between huts: {localFormData.minHutDistance} km - {localFormData.maxHutDistance} km
                </Typography>
                <Slider
                  value={[Number(localFormData.minHutDistance), Number(localFormData.maxHutDistance)]}
                  onChange={(e, v) => handleSliderChange(e, v, 'hutDistanceRange')}
                  valueLabelDisplay="auto"
                  size="small"
                  min={0}
                  max={maxHutDistanceLimit}
                  step={1}
                />
                {!localFormData.useBeelineDistance && (
                  <>
                    <Typography align="center" variant="body2">
                      Ascent between huts: {localFormData.minAscent} m - {localFormData.maxAscent} m
                    </Typography>
                    <Slider
                      value={[localFormData.minAscent, localFormData.maxAscent]}
                      onChange={(e, v) => handleSliderChange(e, v, 'ascentRange')}
                      valueLabelDisplay="auto"
                      size="small"
                      min={0}
                      max={3000}
                      step={50}
                    />
                  </>
                )}
                <Box textAlign="center" mt={1}>
                  <Tooltip title="Off by default: routes only use pairs of huts with an actual mapped hiking trail between them. Tick this to allow straight-line (beeline) distance instead, e.g. for routes crossing a glacier with no marked trail.">
                    <FormControlLabel
                      control={
                        <Checkbox
                          name="useBeelineDistance"
                          checked={Boolean(localFormData.useBeelineDistance)}
                          onChange={handleCheckboxChange}
                          size="small"
                        />
                      }
                      label="Use beeline distance"
                      sx={{ m: 0 }}
                    />
                  </Tooltip>
                </Box>
                {routes.length > 0 && (
                    <Button
                      variant="contained"
                      color="success"
                      onClick={downloadRoutesAsCSV}
                      size="small"
                    >
                      Download CSV
                    </Button>
                  )}
              </Box>
            </Box>
          </Box>
        )}
      </Collapse>
    </Box>
  );
};

export default InputForm;
