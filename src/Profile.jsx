import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './App.css';
import './Profile.css';
import { Modal } from 'react-bootstrap';


function Profile() {
  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: ''
  });
  const navigate = useNavigate();

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`http://localhost:8000/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editForm)
      });

      if (!response.ok) {
        throw new Error('Failed to update profile');
      }

      const updatedUser = await response.json();
      setUser({
        ...user,
        ...updatedUser
      });
      setIsEditing(false);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const response = await fetch(`http://localhost:8000/users/${user.id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to delete account');
      }

      localStorage.removeItem('user');
      navigate('/login');
    } catch (error) {
      console.error('Error deleting account:', error);
      alert('Failed to delete account. Please try again.');
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/login');
      return;
    }

    try {
      const userData = JSON.parse(storedUser);
      
      // Fetch complete user details including phone number
      fetch(`http://localhost:8000/users/${userData.id}`)
        .then(response => {
          if (!response.ok) {
            throw new Error('Failed to fetch user details');
          }
          return response.json();
        })
        .then(completeUserData => {
          // First set the user data
          const userWithImage = {
            ...completeUserData,
            profileImage: userData.profile_image || "https://via.placeholder.com/150"
          };
          setUser(userWithImage);
          setEditForm({
            name: completeUserData.name,
            email: completeUserData.email,
            phone: completeUserData.phone
          });

          // Then fetch all events for this user
          return fetch(`http://localhost:8000/users/${userData.id}/events`);
        })
        .then(response => {
          if (!response.ok) {
            throw new Error('Failed to fetch events');
          }
          return response.json();
        })
        .then(eventsData => {
          setEvents(eventsData);
          setUser(prevUser => ({
            ...prevUser,
            eventsCount: eventsData.length
          }));
        })
        .catch(error => {
          console.error('Error fetching data:', error);
        });
    } catch (error) {
      console.error('Error parsing user data:', error);
      navigate('/login');
    }
  }, [navigate]);

  if (!user) {
    return (
      <div className="profile-container">
        <div className="nav-links">
          <Link to="/dashboard" className="dashboard-link">← Back to Dashboard</Link>
        </div>
        <h1 className="profile-heading">Loading...</h1>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="nav-links">
        <Link to="/dashboard" className="dashboard-link">← Back to Dashboard</Link>
      </div>
      <h1 className="profile-heading">Profile</h1>
      <div className="profile-content">
        <div className="left-section">
          <div className="profile-photo-section">
            <div className="profile-photo-container">
              <img src="https://cdn-icons-png.flaticon.com/512/3177/3177440.png" alt="Profile" className="profile-photo" />
            </div>
          </div>
          <div className="horizontal-divider"></div>
          <div className="profile-details">
            {!isEditing ? (
              <>
                <div className="detail-item">
                  <label>Name:</label>
                  <span>{user.name}</span>
                </div>
                <div className="detail-item">
                  <label>Email:</label>
                  <span>{user.email}</span>
                </div>
                <div className="detail-item">
                  <label>Phone:</label>
                  <span>{user.phone}</span>
                </div>
                <div className="detail-item">
                  <label>Events:</label>
                  <span>{user.eventsCount}</span>
                </div>
                <div className="profile-actions">
                  <button className="edit-button" onClick={() => setIsEditing(true)}>
                    Edit Profile
                  </button>
                  <button className="delete-button" onClick={() => setShowDeleteModal(true)}>
                    Delete Account
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={handleUpdateProfile}>
                <div className="detail-item">
                  <label>Name:</label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                  />
                </div>
                <div className="detail-item">
                  <label>Email:</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                  />
                </div>
                <div className="detail-item">
                  <label>Phone:</label>
                  <input
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                  />
                </div>
                <div className="profile-actions">
                  <button type="submit" className="save-button">Save Changes</button>
                  <button type="button" className="cancel-button" onClick={() => {
                    setIsEditing(false);
                    setEditForm({
                      name: user.name,
                      email: user.email,
                      phone: user.phone
                    });
                  }}>Cancel</button>
                </div>
              </form>
            )}
          </div>
        </div>
        <div className="divider"></div>
        <div className="right-section">
          <table className="events-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Date</th>
                <th>Time</th>
                <th>Day</th>
                <th>Is Notified</th>
              </tr>
            </thead>
            <tbody>
              {events.length > 0 ? (
                events.map((event, index) => (
                  <tr key={index}>
                    <td>{event.event_name}</td>
                    <td>{event.date}</td>
                    <td>{event.time}</td>
                    <td>{event.day}</td>
                    <td>{event.notified ? 'Yes' : 'No'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center' }}>No events found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Account Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Delete Account</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete your account? This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <button className="cancel-button" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </button>
          <button className="delete-button" onClick={handleDeleteAccount}>
            Delete Account
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default Profile;
