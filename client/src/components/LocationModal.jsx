import React, { useState } from 'react';

const locationsData = [
  {
    city: 'Hyderabad',
    clubs: [
      { id: 'hyd-hitech', name: 'PAMS Hitech City Arena', address: 'Plot 42, Mindspace Circle, Hitech City', isMain: true, status: 'Open Now • 5:00 AM - 11:00 PM' },
      { id: 'hyd-jubilee', name: 'PAMS Jubilee Hills Elite Club', address: 'Road No. 36, Jubilee Hills', isMain: false, status: 'Open Now • 5:30 AM - 10:30 PM' },
      { id: 'hyd-gachibowli', name: 'PAMS Gachibowli Sports Hub', address: 'Near Financial District, Gachibowli', isMain: false, status: 'Open Now • 5:00 AM - 11:00 PM' },
      { id: 'hyd-banjara', name: 'PAMS Banjara Hills Studio', address: 'Road No. 10, Banjara Hills', isMain: false, status: 'Open Now • 6:00 AM - 10:00 PM' },
    ]
  },
  {
    city: 'Bengaluru',
    clubs: [
      { id: 'blr-indiranagar', name: 'PAMS Indiranagar Club', address: '100 Feet Road, Indiranagar', isMain: false, status: 'Open Now • 5:30 AM - 11:00 PM' },
      { id: 'blr-koramangala', name: 'PAMS Koramangala Arena', address: '80 Feet Road, 4th Block, Koramangala', isMain: false, status: 'Open Now • 5:00 AM - 11:00 PM' },
      { id: 'blr-whitefield', name: 'PAMS Whitefield Sports Complex', address: 'ITPB Main Road, Whitefield', isMain: false, status: 'Open Now • 5:30 AM - 10:30 PM' },
    ]
  },
  {
    city: 'Mumbai',
    clubs: [
      { id: 'mum-bandra', name: 'PAMS Bandra West Elite Studio', address: 'Linking Road, Bandra West', isMain: false, status: 'Open Now • 6:00 AM - 11:00 PM' },
      { id: 'mum-bkc', name: 'PAMS BKC Athletic Center', address: 'G Block, Bandra Kurla Complex', isMain: false, status: 'Open Now • 5:30 AM - 11:00 PM' },
    ]
  },
  {
    city: 'Delhi-NCR',
    clubs: [
      { id: 'del-gurgaon', name: 'PAMS Cyber City Arena', address: 'Golf Course Road, DLF Phase 5, Gurgaon', isMain: false, status: 'Open Now • 5:00 AM - 11:00 PM' },
      { id: 'del-southdel', name: 'PAMS South Extension Studio', address: 'Ring Road, South Ext Part 2, New Delhi', isMain: false, status: 'Open Now • 6:00 AM - 10:30 PM' },
    ]
  }
];

const LocationModal = ({ isOpen, onClose, selectedLocation, onSelectLocation }) => {
  const [selectedCity, setSelectedCity] = useState('Hyderabad');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const currentCityData = locationsData.find((loc) => loc.city === selectedCity) || locationsData[0];
  const filteredClubs = currentCityData.clubs.filter((club) =>
    club.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    club.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="location-modal-backdrop" onClick={onClose}>
      <div className="location-modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="location-modal-header">
          <div className="location-modal-title-wrap">
            <span className="location-tag">SELECT YOUR PAMS CLUB</span>
            <h3>Choose Your City & Location</h3>
            <p>Find PAMS gyms, elite clubs, and sports academies nearest to you.</p>
          </div>
          <button className="location-modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        {/* City Filter Pills */}
        <div className="location-city-pills">
          {locationsData.map((item) => (
            <button
              key={item.city}
              type="button"
              className={`city-pill ${selectedCity === item.city ? 'active' : ''}`}
              onClick={() => setSelectedCity(item.city)}
            >
              📍 {item.city}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="location-search-box">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A3A3A3" strokeWidth="2">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            placeholder={`Search clubs in ${selectedCity}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Clubs List */}
        <div className="location-clubs-list">
          {filteredClubs.length > 0 ? (
            filteredClubs.map((club) => {
              const isSelected = selectedLocation?.id === club.id;
              return (
                <div
                  key={club.id}
                  className={`location-club-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    onSelectLocation({ ...club, city: selectedCity });
                    onClose();
                  }}
                >
                  <div className="club-card-left">
                    <div className="club-icon-circle">
                      🏋️
                    </div>
                    <div>
                      <div className="club-name-row">
                        <h4>{club.name}</h4>
                        {club.isMain && <span className="main-badge">Flagship Arena</span>}
                      </div>
                      <p className="club-address">{club.address}</p>
                      <span className="club-status">{club.status}</span>
                    </div>
                  </div>
                  <button type="button" className={`btn-select-club ${isSelected ? 'active' : ''}`}>
                    {isSelected ? '✓ Selected' : 'Select'}
                  </button>
                </div>
              );
            })
          ) : (
            <div className="location-empty-state">
              <p>No clubs match "{searchQuery}" in {selectedCity}.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LocationModal;
