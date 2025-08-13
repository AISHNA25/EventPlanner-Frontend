import React, { useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  AppBar,
  Toolbar,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel
} from '@mui/material';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userEvents, setUserEvents] = useState([]);
  const [eventData, setEventData] = useState({
    eventName: '',
    date: '',
    time: '',
    repeat: 'once',
    delete_on_trigger: false
  });

  const fetchUserEvents = async () => {
    const userId = JSON.parse(localStorage.getItem('user')).id;
    try {
      const response = await fetch(`http://localhost:8000/users/${userId}/events/`);
      if (!response.ok) {
        throw new Error('Failed to fetch events');
      }
      const data = await response.json();
      setUserEvents(data);
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  };

  React.useEffect(() => {
    fetchUserEvents();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user'); // Clear user data from localStorage
    navigate('/'); // Navigate to login page
  };

  const handleDateClick = (date) => {
    setSelectedDate(date);
    setEventData({
      ...eventData,
      date: format(date, 'yyyy-MM-dd')
    });
    setIsModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEventData({
      ...eventData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const userId = JSON.parse(localStorage.getItem('user')).id;
    try {
      const response = await fetch(`http://localhost:8000/users/${userId}/events/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          event_name: eventData.eventName,
          date: eventData.date,
          time: eventData.time + ':00',  // Ensure time is in HH:MM:SS format
          day: new Date(eventData.date).toLocaleDateString('en-US', { weekday: 'long' }),
          repeat: eventData.repeat,
          delete_on_trigger: eventData.delete_on_trigger
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create event');
      }

      const data = await response.json();
      console.log('Event created:', data);
      setIsModalOpen(false);
      // Reset form
      setEventData({
        eventName: '',
        date: '',
        time: '',
        repeat: 'once',
        delete_on_trigger: false
      });
      // Refresh the events list
      fetchUserEvents();
    } catch (error) {
      console.error('Error creating event:', error);
      alert('Failed to create event. Please try again.');
    }
  };

  return (
    <div className="dashboard-container">
      <AppBar position="static">
        <Toolbar>
          <Button color="inherit" onClick={() => navigate('/profile')}>
            Profile
          </Button>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Event Reminder
          </Typography>
          <Button color="inherit" onClick={handleLogout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>
      
      <div className="dashboard-content">
        <Calendar
          onChange={handleDateClick}
          value={selectedDate}
          className="dashboard-calendar"
        />
        <Box sx={{ mt: 4, maxWidth: 600, mx: 'auto' }}>
          <Typography variant="h5" gutterBottom>
            Your Events
          </Typography>
          {userEvents.length > 0 ? (
            userEvents.map((event) => (
              <Box
                key={event.id}
                sx={{
                  border: '1px solid #ddd',
                  borderRadius: 1,
                  p: 2,
                  mb: 2,
                  backgroundColor: '#f5f5f5'
                }}
              >
                <Typography variant="h6">{event.event_name}</Typography>
                <Typography>
                  Date: {new Date(event.date).toLocaleDateString()}
                </Typography>
                <Typography>
                  Time: {event.time}
                </Typography>
                <Typography>
                  Repeat: {event.repeat.charAt(0).toUpperCase() + event.repeat.slice(1)}
                </Typography>
              </Box>
            ))
          ) : (
            <Typography color="text.secondary">No events scheduled</Typography>
          )}
        </Box>
      </div>

      <Dialog open={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <DialogTitle>Create New Event</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                label="Event Name"
                name="eventName"
                value={eventData.eventName}
                onChange={handleInputChange}
                required
                fullWidth
              />
              <TextField
                label="Date"
                type="date"
                name="date"
                value={eventData.date}
                onChange={handleInputChange}
                required
                fullWidth
                InputLabelProps={{
                  shrink: true,
                }}
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={eventData.delete_on_trigger}
                    onChange={(e) => setEventData({
                      ...eventData,
                      delete_on_trigger: e.target.checked
                    })}
                    name="delete_on_trigger"
                  />
                }
                label="Delete event automatically after trigger"
              />
              <TextField
                label="Time"
                type="time"
                name="time"
                value={eventData.time}
                onChange={handleInputChange}
                required
                fullWidth
                InputLabelProps={{
                  shrink: true,
                }}
                inputProps={{
                  step: 300, // 5 min steps
                }}
              />
              <FormControl fullWidth>
                <InputLabel id="repeat-label">Repeat</InputLabel>
                <Select
                  labelId="repeat-label"
                  name="repeat"
                  value={eventData.repeat}
                  label="Repeat"
                  onChange={handleInputChange}
                >
                  <MenuItem value="once">Once</MenuItem>
                  <MenuItem value="daily">Daily</MenuItem>
                  <MenuItem value="monday-friday">Monday - Friday</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" color="primary">
              Create Event
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  );
};

export default Dashboard;
