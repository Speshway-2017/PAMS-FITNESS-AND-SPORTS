import React, { useState, useEffect, useRef } from 'react';
import {
  getStoredLandingContent,
  saveStoredLandingContent,
  resetStoredLandingContent,
  DEFAULT_LANDING_CONTENT,
} from '../utils/landingContent';
import { uploadLandingImage } from '../services/api';
import { compressImageFile } from '../utils/imageCompressor';
import './LandingPageCMSManager.css';

// Default fallback image assets for preview if custom URL not set
import heroAthleteImg from '../assets/hero_athlete.jpg';
import cricketHeroImg from '../assets/cricket_action.jpg';
import basketballHeroImg from '../assets/basketball_action.jpg';
import bannerSoccerImg from '../assets/sports_banner_soccer.jpg';
import footballSlideImg from '../assets/football_slide_exact.jpg';
import badmintonSmashImg from '../assets/badminton_smash_exact.jpg';
import swimmingActionImg from '../assets/swimming_action.jpg';
import pickleballActionImg from '../assets/pickleball_action.jpg';
import trainersBgImg from '../assets/trainers_bg_gym.jpg';
import trainerRohitImg from '../assets/trainer_rohit_exact.jpg';
import trainerSnehaImg from '../assets/trainer_sneha_exact.jpg';
import coachShuttleImg from '../assets/coach_shuttle.jpg';
import coachSwimmingImg from '../assets/coach_swimming.jpg';
import coachBasketballImg from '../assets/coach_basketball.jpg';
import gymStrengthImg from '../assets/gym_pushups.jpg';
import yogaImg from '../assets/yoga_meditation.jpg';
import zumbaDancePartyImg from '../assets/zumba_dance_party.jpg';
import zumbaLatinCardioImg from '../assets/zumba_latin_cardio.jpg';
import zumbaToningImg from '../assets/zumba_toning.jpg';

const defaultHeroPreviews = [heroAthleteImg, cricketHeroImg, basketballHeroImg];
const defaultSportImageMap = {
  football: footballSlideImg,
  badminton: badmintonSmashImg,
  cricket: cricketHeroImg,
  basketball: basketballHeroImg,
  swimming: swimmingActionImg,
  pickleball: pickleballActionImg,
};
const defaultTrainerImageMap = {
  'rohit-sharma': trainerRohitImg,
  'sneha-verma': trainerSnehaImg,
  'coach-shuttle': coachShuttleImg,
  'coach-swimming': coachSwimmingImg,
  'coach-basketball': coachBasketballImg,
};
const defaultGymClassImageMap = {
  'strength-powerlifting': heroAthleteImg,
  'strength-hypertrophy': gymStrengthImg,
  'strength-kettlebell': heroAthleteImg,
  'strength-upper-body': gymStrengthImg,
  'cardio-sprint': footballSlideImg,
  'spin-indoor': zumbaDancePartyImg,
  'cardio-sprint-agility': heroAthleteImg,
  'aqua-cardio': swimmingActionImg,
  'yoga-flow': yogaImg,
  'vinyasa-power': yogaImg,
  'yin-recovery': yogaImg,
  'mindful-meditation': yogaImg,
  'hiit-burn': heroAthleteImg,
  'tabata-inferno': heroAthleteImg,
  'metabolic-strength': gymStrengthImg,
  'cross-hiit-circuit': basketballHeroImg,
  'functional-mobility': pickleballActionImg,
  'trx-suspension': gymStrengthImg,
  'battle-ropes': heroAthleteImg,
  'athletic-mechanics': basketballHeroImg,
  'zumba-dance': zumbaDancePartyImg,
  'latin-cardio': zumbaLatinCardioImg,
  'zumba-toning': zumbaToningImg,
  'aqua-zumba': swimmingActionImg,
};
const gymCategoryDefaultFallbackMap = {
  strength: gymStrengthImg,
  cardio: footballSlideImg,
  yoga: yogaImg,
  hiit: heroAthleteImg,
  functional: pickleballActionImg,
  zumba: zumbaDancePartyImg,
};

// Reusable Cloudinary Image Upload & Preview Component
function ImageUploadField({ label, value, onChange, folder = 'landing', defaultImage, token, showToast }) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      if (showToast) showToast('Please select a valid image file (PNG, JPG, WebP)', 'error');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      if (showToast) showToast('Image file size must be under 15MB', 'error');
      return;
    }

    setIsUploading(true);
    try {
      // 1. Fast client-side image compression
      const compressedDataUrl = await compressImageFile(file, {
        maxWidth: 1200,
        maxHeight: 1200,
        quality: 0.85,
      });

      // 2. Upload to Cloudinary backend endpoint
      try {
        const res = await uploadLandingImage(compressedDataUrl, folder, token);
        if (res && res.url) {
          onChange(res.url);
          if (showToast) showToast('Image uploaded to Cloudinary successfully!');
        } else {
          onChange(compressedDataUrl);
          if (showToast) showToast('Image updated successfully!');
        }
      } catch (err) {
        console.warn('Landing image upload notice (fallback applied):', err.message);
        onChange(compressedDataUrl);
        if (showToast) showToast('Image updated successfully (saved locally)!');
      } finally {
        setIsUploading(false);
      }
    } catch (err) {
      setIsUploading(false);
      if (showToast) showToast('Error processing image file: ' + err.message, 'error');
    }
  };

  const currentImg = value || defaultImage;

  return (
    <div className="cms-image-upload-field">
      <label className="cms-img-field-label">
        <span>📷</span> {label}
      </label>
      <div className="cms-img-upload-box">
        {currentImg ? (
          <div className="cms-img-preview-wrap">
            <img src={currentImg} alt="Preview" className="cms-img-preview" />
            {value && <span className="cms-img-badge">Cloudinary</span>}
          </div>
        ) : (
          <div className="cms-img-placeholder">No Image Configured</div>
        )}

        <div className="cms-img-controls">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept="image/*"
            style={{ display: 'none' }}
          />

          <button
            type="button"
            className="btn-cms-upload-cloud"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            {isUploading ? (
              <>
                <span className="cms-spinner-sm" /> Uploading...
              </>
            ) : (
              <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="17 8 12 3 7 8"></polyline>
                  <line x1="12" y1="3" x2="12" y2="15"></line>
                </svg>
                Upload to Cloudinary
              </>
            )}
          </button>

          {value && (
            <button
              type="button"
              className="btn-cms-reset-img"
              onClick={() => onChange('')}
              title="Reset to default image"
            >
              Reset to Default
            </button>
          )}

          <div className="cms-img-url-direct">
            <input
              type="text"
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Or paste Cloudinary / Web image URL directly..."
              className="cms-img-url-input"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LandingPageCMSManager({ token, onPreviewSite, showToast }) {
  const [content, setContent] = useState(getStoredLandingContent);
  const [activeSubTab, setActiveSubTab] = useState('hero'); // 'hero' | 'sports' | 'gym' | 'trainers' | 'memberships' | 'contact'
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  const [activeMembershipTab, setActiveMembershipTab] = useState('gym'); // 'gym' | 'sports'
  const [selectedTrainerCategoryFilter, setSelectedTrainerCategoryFilter] = useState('all');
  const [isAddingTrainer, setIsAddingTrainer] = useState(false);
  const [selectedGymCategoryFilter, setSelectedGymCategoryFilter] = useState('all');
  const [isAddingGymClass, setIsAddingGymClass] = useState(false);
  const [isAddingPlan, setIsAddingPlan] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [newPlan, setNewPlan] = useState({
    category: 'gym',
    name: '',
    subtitle: '',
    popular: false,
    monthlyPrice: '2,499',
    quarterlyPrice: '6,499',
    yearlyPrice: '22,999',
    features: 'Gym Floor & Weight Room Access, Group Fitness Classes, Locker & Shower Facilities, Mobile App Bio-Tracking',
  });

  const [newGymClass, setNewGymClass] = useState({
    category: 'strength',
    title: '',
    subtitle: '',
    duration: '45 mins',
    level: 'All Levels',
    image: '',
  });

  const [newTrainer, setNewTrainer] = useState({
    name: '',
    role: '',
    tag: '',
    category: 'gym',
    sportType: '',
    experience: '5+ Years Experience',
    rating: '4.9',
    reviews: '50',
    image: '',
    badgeType: 'left-ribbon',
    bio: '',
    specialties: '',
    certifications: '',
    slots: '',
  });

  // Sync from backend if available
  useEffect(() => {
    const fetchRemoteContent = async () => {
      try {
        const res = await fetch('/api/admin/landing-content');
        if (res.ok) {
          const remote = await res.json();
          if (remote && remote.hero) {
            const merged = { ...DEFAULT_LANDING_CONTENT, ...remote };
            if (!merged.hero?.slides || !Array.isArray(merged.hero.slides) || merged.hero.slides.length === 0) {
              merged.hero = { ...merged.hero, slides: DEFAULT_LANDING_CONTENT.hero.slides };
            }
            if (!merged.sports?.items || !Array.isArray(merged.sports.items) || merged.sports.items.length === 0) {
              merged.sports = { ...merged.sports, items: DEFAULT_LANDING_CONTENT.sports.items };
            }
            if (!merged.trainers?.items || !Array.isArray(merged.trainers.items) || merged.trainers.items.length === 0) {
              merged.trainers = { ...(merged.trainers || DEFAULT_LANDING_CONTENT.trainers), items: DEFAULT_LANDING_CONTENT.trainers.items };
            }
            if (!merged.gym?.stats || !Array.isArray(merged.gym.stats) || merged.gym.stats.length === 0) {
              merged.gym = { ...(merged.gym || DEFAULT_LANDING_CONTENT.gym), stats: DEFAULT_LANDING_CONTENT.gym.stats };
            }
            if (!merged.gym?.features || !Array.isArray(merged.gym.features) || merged.gym.features.length === 0) {
              merged.gym = { ...(merged.gym || DEFAULT_LANDING_CONTENT.gym), features: DEFAULT_LANDING_CONTENT.gym.features };
            }
            if (!merged.gym?.classes || !Array.isArray(merged.gym.classes) || merged.gym.classes.length === 0) {
              merged.gym = { ...(merged.gym || DEFAULT_LANDING_CONTENT.gym), classes: DEFAULT_LANDING_CONTENT.gym.classes };
            }
            if (!merged.memberships?.gym || !Array.isArray(merged.memberships.gym) || merged.memberships.gym.length === 0) {
              merged.memberships = { ...(merged.memberships || DEFAULT_LANDING_CONTENT.memberships), gym: DEFAULT_LANDING_CONTENT.memberships.gym };
            }
            if (!merged.memberships?.sports || !Array.isArray(merged.memberships.sports) || merged.memberships.sports.length === 0) {
              merged.memberships = { ...(merged.memberships || DEFAULT_LANDING_CONTENT.memberships), sports: DEFAULT_LANDING_CONTENT.memberships.sports };
            }
            setContent(merged);
            saveStoredLandingContent(merged);
          }
        }
      } catch (e) {
        // Fallback gracefully to local storage
      }
    };
    fetchRemoteContent();
  }, []);

  const handlePublishChanges = async () => {
    setIsSaving(true);
    try {
      // 1. Save to local storage and trigger live event across app
      saveStoredLandingContent(content);

      // 2. Persist to MongoDB backend if token exists
      const authToken = token || localStorage.getItem('pams_admin_token') || localStorage.getItem('token');
      await fetch('/api/admin/landing-content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authToken ? `Bearer ${authToken}` : '',
        },
        body: JSON.stringify(content),
      });

      setIsSaving(false);
      setSaveSuccess(true);
      if (showToast) showToast('All landing page updates published live successfully!');
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setIsSaving(false);
      if (showToast) showToast('Saved locally. Backend sync notice: ' + err.message, 'error');
    }
  };

  const handleResetDefaults = () => {
    if (window.confirm('Are you sure you want to reset all landing page content and images back to defaults?')) {
      const def = resetStoredLandingContent();
      setContent(def);
      if (showToast) showToast('Reset all landing page content to default presets.');
    }
  };

  // Helper mutation functions
  const updateHeroSlide = (slideIdx, field, value) => {
    setContent((prev) => {
      const newSlides = [...prev.hero.slides];
      newSlides[slideIdx] = {
        ...newSlides[slideIdx],
        [field]: value,
      };
      return {
        ...prev,
        hero: {
          ...prev.hero,
          slides: newSlides,
        },
      };
    });
  };

  const updateSportsMeta = (field, value) => {
    setContent((prev) => ({
      ...prev,
      sports: {
        ...prev.sports,
        [field]: value,
      },
    }));
  };

  const updateSportItem = (sportIdx, field, value) => {
    setContent((prev) => {
      const items = [...prev.sports.items];
      items[sportIdx] = {
        ...items[sportIdx],
        [field]: value,
      };
      return {
        ...prev,
        sports: {
          ...prev.sports,
          items,
        },
      };
    });
  };

  const handleAddSport = () => {
    const newSport = {
      id: `sport-${Date.now()}`,
      name: 'New Sport Arena',
      type: 'Indoor',
      pricePerHour: 750,
      courtsCount: 2,
      description: 'Championship grade court facility with professional illumination',
      image: '',
    };
    setContent((prev) => ({
      ...prev,
      sports: {
        ...prev.sports,
        items: [...prev.sports.items, newSport],
      },
    }));
  };

  const handleDeleteSport = (sportIdx) => {
    setContent((prev) => {
      const items = prev.sports.items.filter((_, idx) => idx !== sportIdx);
      return {
        ...prev,
        sports: {
          ...prev.sports,
          items,
        },
      };
    });
  };

  const updateGymMeta = (field, value) => {
    setContent((prev) => ({
      ...prev,
      gym: {
        ...prev.gym,
        [field]: value,
      },
    }));
  };

  const updateGymStat = (statIdx, field, value) => {
    setContent((prev) => {
      const stats = [...prev.gym.stats];
      stats[statIdx] = {
        ...stats[statIdx],
        [field]: value,
      };
      return {
        ...prev,
        gym: {
          ...prev.gym,
          stats,
        },
      };
    });
  };

  const updateGymFeature = (featIdx, field, value) => {
    setContent((prev) => {
      const features = [...prev.gym.features];
      features[featIdx] = {
        ...features[featIdx],
        [field]: value,
      };
      return {
        ...prev,
        gym: {
          ...prev.gym,
          features,
        },
      };
    });
  };

  const handleSaveNewGymClass = () => {
    if (!newGymClass.title.trim()) {
      if (showToast) showToast('Please enter class/program title', 'error');
      return;
    }
    const classObj = {
      id: `gym-class-${Date.now()}`,
      title: newGymClass.title.trim(),
      subtitle: newGymClass.subtitle.trim() || 'High performance training program',
      duration: newGymClass.duration.trim() || '45 mins',
      level: newGymClass.level.trim() || 'All Levels',
      category: newGymClass.category || 'strength',
      image: newGymClass.image || '',
    };
    setContent((prev) => {
      const existing = prev.gym?.classes || DEFAULT_LANDING_CONTENT.gym.classes || [];
      return {
        ...prev,
        gym: {
          ...(prev.gym || DEFAULT_LANDING_CONTENT.gym),
          classes: [...existing, classObj],
        },
      };
    });
    setIsAddingGymClass(false);
    setNewGymClass({
      category: 'strength',
      title: '',
      subtitle: '',
      duration: '45 mins',
      level: 'All Levels',
      image: '',
    });
    if (showToast) showToast(`Program ${classObj.title} added successfully!`);
  };

  const updateGymClass = (classIdx, field, value) => {
    setContent((prev) => {
      const classes = [...(prev.gym?.classes || DEFAULT_LANDING_CONTENT.gym.classes || [])];
      classes[classIdx] = {
        ...classes[classIdx],
        [field]: value,
      };
      return {
        ...prev,
        gym: {
          ...(prev.gym || DEFAULT_LANDING_CONTENT.gym),
          classes,
        },
      };
    });
  };

  const handleDeleteGymClass = (classIdx) => {
    setContent((prev) => {
      const classes = (prev.gym?.classes || DEFAULT_LANDING_CONTENT.gym.classes || []).filter((_, idx) => idx !== classIdx);
      return {
        ...prev,
        gym: {
          ...(prev.gym || DEFAULT_LANDING_CONTENT.gym),
          classes,
        },
      };
    });
    if (showToast) showToast('Program removed.');
  };

  const handleAddGymStat = () => {
    setContent((prev) => ({
      ...prev,
      gym: {
        ...(prev.gym || DEFAULT_LANDING_CONTENT.gym),
        stats: [...(prev.gym?.stats || DEFAULT_LANDING_CONTENT.gym.stats || []), { label: 'New Metric', value: '100+' }],
      },
    }));
  };

  const handleDeleteGymStat = (statIdx) => {
    setContent((prev) => ({
      ...prev,
      gym: {
        ...(prev.gym || DEFAULT_LANDING_CONTENT.gym),
        stats: (prev.gym?.stats || DEFAULT_LANDING_CONTENT.gym.stats || []).filter((_, idx) => idx !== statIdx),
      },
    }));
  };

  const handleAddGymFeature = () => {
    setContent((prev) => ({
      ...prev,
      gym: {
        ...(prev.gym || DEFAULT_LANDING_CONTENT.gym),
        features: [...(prev.gym?.features || DEFAULT_LANDING_CONTENT.gym.features || []), { title: 'New Training Zone', desc: 'State of the art specialized equipment and training zone.' }],
      },
    }));
  };

  const handleDeleteGymFeature = (featIdx) => {
    setContent((prev) => ({
      ...prev,
      gym: {
        ...(prev.gym || DEFAULT_LANDING_CONTENT.gym),
        features: (prev.gym?.features || DEFAULT_LANDING_CONTENT.gym.features || []).filter((_, idx) => idx !== featIdx),
      },
    }));
  };

  const updateTrainersMeta = (field, value) => {
    setContent((prev) => ({
      ...prev,
      trainers: {
        ...(prev.trainers || DEFAULT_LANDING_CONTENT.trainers),
        [field]: value,
      },
    }));
  };

  const handleSaveNewTrainer = () => {
    if (!newTrainer.name.trim()) {
      if (showToast) showToast('Please enter trainer name', 'error');
      return;
    }
    const trainerObj = {
      id: `trainer-${Date.now()}`,
      name: newTrainer.name.trim(),
      role: newTrainer.role.trim() || 'Fitness & Sports Coach',
      tag: newTrainer.tag.trim() || 'CERTIFIED COACH',
      category: newTrainer.category || 'gym',
      sportType: newTrainer.sportType || '',
      experience: newTrainer.experience || '5+ Years Experience',
      rating: newTrainer.rating || '4.9',
      reviews: newTrainer.reviews || '50',
      image: newTrainer.image || '',
      badgeType: newTrainer.badgeType || null,
      bio: newTrainer.bio || 'Certified professional trainer at PAMS Fitness & Sports Arena.',
      specialties: typeof newTrainer.specialties === 'string'
        ? newTrainer.specialties.split(',').map((s) => s.trim()).filter(Boolean)
        : (newTrainer.specialties || []),
      certifications: typeof newTrainer.certifications === 'string'
        ? newTrainer.certifications.split(',').map((s) => s.trim()).filter(Boolean)
        : (newTrainer.certifications || []),
      slots: typeof newTrainer.slots === 'string'
        ? newTrainer.slots.split(',').map((s) => s.trim()).filter(Boolean)
        : (newTrainer.slots || ['06:00 AM - 07:30 AM', '05:30 PM - 07:00 PM']),
    };

    setContent((prev) => {
      const existing = prev.trainers?.items || DEFAULT_LANDING_CONTENT.trainers.items || [];
      return {
        ...prev,
        trainers: {
          ...(prev.trainers || DEFAULT_LANDING_CONTENT.trainers),
          items: [...existing, trainerObj],
        },
      };
    });

    setIsAddingTrainer(false);
    setNewTrainer({
      name: '',
      role: '',
      tag: '',
      category: 'gym',
      sportType: '',
      experience: '5+ Years Experience',
      rating: '4.9',
      reviews: '50',
      image: '',
      badgeType: 'left-ribbon',
      bio: '',
      specialties: '',
      certifications: '',
      slots: '',
    });
    if (showToast) showToast(`Trainer ${trainerObj.name} added successfully!`);
  };

  const updateTrainerItem = (trainerIdx, field, value) => {
    setContent((prev) => {
      const items = [...(prev.trainers?.items || DEFAULT_LANDING_CONTENT.trainers.items || [])];
      items[trainerIdx] = {
        ...items[trainerIdx],
        [field]: value,
      };
      return {
        ...prev,
        trainers: {
          ...(prev.trainers || DEFAULT_LANDING_CONTENT.trainers),
          items,
        },
      };
    });
  };

  const handleDeleteTrainer = (trainerIdx) => {
    if (window.confirm('Are you sure you want to remove this trainer from the landing page?')) {
      setContent((prev) => {
        const items = (prev.trainers?.items || DEFAULT_LANDING_CONTENT.trainers.items || []).filter((_, idx) => idx !== trainerIdx);
        return {
          ...prev,
          trainers: {
            ...(prev.trainers || DEFAULT_LANDING_CONTENT.trainers),
            items,
          },
        };
      });
      if (showToast) showToast('Trainer removed.');
    }
  };

  const updateMembershipMeta = (field, value) => {
    setContent((prev) => ({
      ...prev,
      memberships: {
        ...prev.memberships,
        [field]: value,
      },
    }));
  };

  const updateMembershipPlan = (category, planIdx, field, value) => {
    setContent((prev) => {
      const catPlans = [...prev.memberships[category]];
      catPlans[planIdx] = {
        ...catPlans[planIdx],
        [field]: value,
      };
      return {
        ...prev,
        memberships: {
          ...prev.memberships,
          [category]: catPlans,
        },
      };
    });
  };

  const handleSaveNewPlan = () => {
    if (!newPlan.name.trim()) {
      if (showToast) showToast('Please enter plan name', 'error');
      return;
    }
    const targetCategory = newPlan.category || activeMembershipTab || 'gym';
    const featuresList = typeof newPlan.features === 'string'
      ? (newPlan.features.includes('\n')
          ? newPlan.features.split('\n')
          : newPlan.features.split(',')
        ).map((f) => f.trim()).filter(Boolean)
      : (newPlan.features || []);

    const planObj = {
      id: `${targetCategory}-${Date.now()}`,
      name: newPlan.name.trim(),
      subtitle: newPlan.subtitle.trim() || 'Flexible Membership Plan',
      popular: Boolean(newPlan.popular),
      monthlyPrice: newPlan.monthlyPrice.trim() || '2,499',
      quarterlyPrice: newPlan.quarterlyPrice.trim() || '6,499',
      yearlyPrice: newPlan.yearlyPrice.trim() || '22,999',
      features: featuresList.length > 0 ? featuresList : ['Full Facility Access', 'Locker & Shower Facilities'],
    };

    setContent((prev) => {
      const existing = prev.memberships?.[targetCategory] || DEFAULT_LANDING_CONTENT.memberships[targetCategory] || [];
      return {
        ...prev,
        memberships: {
          ...(prev.memberships || DEFAULT_LANDING_CONTENT.memberships),
          [targetCategory]: [...existing, planObj],
        },
      };
    });

    setIsAddingPlan(false);
    setNewPlan({
      category: targetCategory,
      name: '',
      subtitle: '',
      popular: false,
      monthlyPrice: '2,499',
      quarterlyPrice: '6,499',
      yearlyPrice: '22,999',
      features: 'Gym Floor & Weight Room Access, Group Fitness Classes, Locker & Shower Facilities, Mobile App Bio-Tracking',
    });
    if (showToast) showToast(`Membership tier ${planObj.name} added successfully!`);
  };

  const handleDeleteMembershipPlan = (category, planIdx) => {
    if (window.confirm('Are you sure you want to remove this membership tier?')) {
      setContent((prev) => {
        const existing = prev.memberships?.[category] || DEFAULT_LANDING_CONTENT.memberships[category] || [];
        const updated = existing.filter((_, idx) => idx !== planIdx);
        return {
          ...prev,
          memberships: {
            ...(prev.memberships || DEFAULT_LANDING_CONTENT.memberships),
            [category]: updated,
          },
        };
      });
      if (showToast) showToast('Membership tier removed.');
    }
  };

  const updateContact = (field, value) => {
    setContent((prev) => ({
      ...prev,
      contact: {
        ...prev.contact,
        [field]: value,
      },
    }));
  };

  return (
    <div className="cms-studio-wrapper">
      {/* CMS HEADER & ACTION BAR */}
      <div className="cms-top-action-bar">
        <div className="cms-header-text">
          <div className="cms-badge-tag">⚡ LIVE CONTENT STUDIO & CLOUDINARY ASSETS</div>
          <h2 className="cms-heading">Landing Page Content & Media Manager</h2>
          <p className="cms-subheading">
            Modify text, headlines, sports pricing, membership packages, and upload high-resolution images to Cloudinary for every section on the public landing page.
          </p>
        </div>

        <div className="cms-actions-group">
          <button type="button" className="btn-cms-reset" onClick={handleResetDefaults}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
              <path d="M3 3v5h5"></path>
            </svg>
            Reset Defaults
          </button>

          {onPreviewSite && (
            <button type="button" className="btn-cms-preview" onClick={onPreviewSite}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
              View Live Website
            </button>
          )}

          <button
            type="button"
            className={`btn-cms-publish ${isSaving ? 'loading' : ''} ${saveSuccess ? 'success' : ''}`}
            onClick={handlePublishChanges}
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <span className="cms-spinner" /> Publishing...
              </>
            ) : saveSuccess ? (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                Published Live!
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                  <polyline points="17 21 17 13 7 13 7 21"></polyline>
                  <polyline points="7 3 7 8 15 8"></polyline>
                </svg>
                Publish Live Changes
              </>
            )}
          </button>
        </div>
      </div>

      {/* SUB-SECTION SELECTOR TABS */}
      <div className="cms-tabs-pill-row">
        <button
          className={`cms-tab-btn ${activeSubTab === 'hero' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('hero')}
        >
          <span>🌟</span> Hero Showcase & Slides
        </button>
        <button
          className={`cms-tab-btn ${activeSubTab === 'sports' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('sports')}
        >
          <span>⚽</span> Sports Showcase & Courts
        </button>
        <button
          className={`cms-tab-btn ${activeSubTab === 'gym' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('gym')}
        >
          <span>🏋️</span> Gym, Fitness & Stats
        </button>
        <button
          className={`cms-tab-btn ${activeSubTab === 'trainers' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('trainers')}
        >
          <span>🥋</span> Meet Our Trainers
        </button>
        <button
          className={`cms-tab-btn ${activeSubTab === 'memberships' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('memberships')}
        >
          <span>💳</span> Membership Plans & Rates
        </button>
        <button
          className={`cms-tab-btn ${activeSubTab === 'contact' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('contact')}
        >
          <span>📞</span> Contact, Location & Footer
        </button>
      </div>

      {/* SUB-TAB 1: HERO CAROUSEL */}
      {activeSubTab === 'hero' && (
        <div className="cms-card-section">
          <div className="cms-section-header">
            <div>
              <h3>Hero Showcase Slides & Cloudinary Imagery</h3>
              <p>Configure the rotating hero banner headlines, badges, call-to-actions, and upload custom Cloudinary images.</p>
            </div>

            {/* Slide Selector Buttons */}
            <div className="cms-slide-buttons">
              {content.hero.slides.map((slide, idx) => (
                <button
                  key={slide.id || idx}
                  className={`cms-slide-select-btn ${activeHeroSlide === idx ? 'active' : ''}`}
                  onClick={() => setActiveHeroSlide(idx)}
                >
                  Slide #{idx + 1} {idx === 0 ? '(Fitness)' : idx === 1 ? '(Cricket/Arena)' : '(Swimming)'}
                </button>
              ))}
            </div>
          </div>

          {/* Current Slide Form */}
          {content.hero.slides[activeHeroSlide] && (
            <div className="cms-form-grid">
              {/* Cloudinary Image Upload for Slide */}
              <div className="cms-form-group full-width">
                <ImageUploadField
                  label={`Hero Slide #${activeHeroSlide + 1} Visual Image (Stored in Cloudinary)`}
                  value={content.hero.slides[activeHeroSlide].image}
                  onChange={(newUrl) => updateHeroSlide(activeHeroSlide, 'image', newUrl)}
                  defaultImage={defaultHeroPreviews[activeHeroSlide % defaultHeroPreviews.length]}
                  token={token}
                  showToast={showToast}
                />
              </div>

              <div className="cms-form-group">
                <label>Top Category Breadcrumb (e.g. FITNESS / SPORTS / WELLNESS)</label>
                <input
                  type="text"
                  value={content.hero.slides[activeHeroSlide].categoryTracker || ''}
                  onChange={(e) => updateHeroSlide(activeHeroSlide, 'categoryTracker', e.target.value)}
                  placeholder="FITNESS / SPORTS / WELLNESS"
                />
              </div>

              <div className="cms-form-group">
                <label>Floating Accent Badge (e.g. Strength & Performance)</label>
                <input
                  type="text"
                  value={content.hero.slides[activeHeroSlide].badge || ''}
                  onChange={(e) => updateHeroSlide(activeHeroSlide, 'badge', e.target.value)}
                  placeholder="Strength & Performance"
                />
              </div>

              <div className="cms-form-group">
                <label>Top Line Headline (White Text)</label>
                <input
                  type="text"
                  value={content.hero.slides[activeHeroSlide].headlineTop || ''}
                  onChange={(e) => updateHeroSlide(activeHeroSlide, 'headlineTop', e.target.value)}
                  placeholder="TRAIN HARD."
                />
              </div>

              <div className="cms-form-group">
                <label>Highlighted Accent Phrase (Red Gradient Text)</label>
                <input
                  type="text"
                  value={content.hero.slides[activeHeroSlide].headlineHighlight || ''}
                  onChange={(e) => updateHeroSlide(activeHeroSlide, 'headlineHighlight', e.target.value)}
                  placeholder="PLAY HARDER."
                />
              </div>

              <div className="cms-form-group full-width">
                <label>Hero Subtext Description</label>
                <textarea
                  rows="3"
                  value={content.hero.slides[activeHeroSlide].subtext || ''}
                  onChange={(e) => updateHeroSlide(activeHeroSlide, 'subtext', e.target.value)}
                  placeholder="Get access to world-class gyms, expert trainers, and multiple sports..."
                />
              </div>

              <div className="cms-form-group">
                <label>Primary CTA Button Label</label>
                <input
                  type="text"
                  value={content.hero.slides[activeHeroSlide].ctaPrimary || 'Join Now'}
                  onChange={(e) => updateHeroSlide(activeHeroSlide, 'ctaPrimary', e.target.value)}
                  placeholder="Join Now"
                />
              </div>

              <div className="cms-form-group">
                <label>Secondary CTA Button Label</label>
                <input
                  type="text"
                  value={content.hero.slides[activeHeroSlide].ctaSecondary || 'Explore Sports'}
                  onChange={(e) => updateHeroSlide(activeHeroSlide, 'ctaSecondary', e.target.value)}
                  placeholder="Explore Sports"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: SPORTS SHOWCASE & COURTS */}
      {activeSubTab === 'sports' && (
        <div className="cms-card-section">
          <div className="cms-section-header">
            <div>
              <h3>Sports Arena & Court Booking Showcase</h3>
              <p>Configure sport names, court counts, hourly booking rates, descriptions, and upload Cloudinary court photography.</p>
            </div>
            <button type="button" className="btn-cms-add" onClick={handleAddSport}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Add New Sport
            </button>
          </div>

          <div className="cms-form-grid" style={{ marginBottom: 24 }}>
            <div className="cms-form-group">
              <label>Section Title</label>
              <input
                type="text"
                value={content.sports?.sectionTitle || 'SPORTS'}
                onChange={(e) => updateSportsMeta('sectionTitle', e.target.value)}
                placeholder="SPORTS"
              />
            </div>
            <div className="cms-form-group">
              <label>Section Subtitle / Tagline</label>
              <input
                type="text"
                value={content.sports?.sectionSubtitle || 'Play. Compete. Grow.'}
                onChange={(e) => updateSportsMeta('sectionSubtitle', e.target.value)}
                placeholder="Play. Compete. Grow."
              />
            </div>

            <div className="cms-form-group full-width">
              <ImageUploadField
                label="Header Banner Action Player Image (Cloudinary)"
                value={content.sports?.bannerImage}
                onChange={(newUrl) => updateSportsMeta('bannerImage', newUrl)}
                defaultImage={bannerSoccerImg}
                token={token}
                showToast={showToast}
              />
            </div>
          </div>

          <h4 className="cms-subsection-title">Sports Cards & Individual Court Assets</h4>
          <div className="cms-items-list-grid">
            {content.sports?.items?.map((sport, idx) => {
              const defaultSportImg = defaultSportImageMap[sport.id] || footballSlideImg;
              return (
                <div key={sport.id || idx} className="cms-item-card">
                  <div className="cms-item-card-header">
                    <div className="cms-item-num">#{idx + 1}</div>
                    <input
                      type="text"
                      className="cms-item-title-input"
                      value={sport.name}
                      onChange={(e) => updateSportItem(idx, 'name', e.target.value)}
                      placeholder="Sport Name"
                    />
                    <select
                      className="cms-item-select"
                      value={sport.type}
                      onChange={(e) => updateSportItem(idx, 'type', e.target.value)}
                    >
                      <option value="Indoor">Indoor</option>
                      <option value="Outdoor">Outdoor</option>
                    </select>
                    <button
                      type="button"
                      className="btn-cms-delete"
                      onClick={() => handleDeleteSport(idx)}
                      title="Delete Sport"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="cms-item-fields">
                    <div className="cms-field-row">
                      <div>
                        <label>Court/Turf Count</label>
                        <input
                          type="number"
                          value={sport.courtsCount || 1}
                          onChange={(e) => updateSportItem(idx, 'courtsCount', parseInt(e.target.value, 10) || 1)}
                        />
                      </div>
                      <div>
                        <label>Rate / Hour (₹)</label>
                        <input
                          type="number"
                          value={sport.pricePerHour || 500}
                          onChange={(e) => updateSportItem(idx, 'pricePerHour', parseInt(e.target.value, 10) || 500)}
                        />
                      </div>
                    </div>

                    <div>
                      <label>Court Specifications / Description</label>
                      <input
                        type="text"
                        value={sport.description || ''}
                        onChange={(e) => updateSportItem(idx, 'description', e.target.value)}
                        placeholder="e.g. FIFA standard synthetic turf..."
                      />
                    </div>

                    <ImageUploadField
                      label={`${sport.name} Card Background Image (Cloudinary)`}
                      value={sport.image}
                      onChange={(newUrl) => updateSportItem(idx, 'image', newUrl)}
                      defaultImage={defaultSportImg}
                      token={token}
                      showToast={showToast}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: GYM, FITNESS & STATS */}
      {activeSubTab === 'gym' && (
        <div className="cms-card-section">
          {/* PROMINENT TOP HERO BANNER */}
          <div className="cms-trainer-header-banner">
            <div className="banner-info">
              <h4>🏋️ Gym, Fitness Programs & Facility Management</h4>
              <p>Manage workout programs across Strength, Cardio, Yoga, HIIT, Functional & Zumba with custom Cloudinary cover images.</p>
            </div>
            <button
              type="button"
              className="btn-add-trainer-prominent"
              onClick={() => setIsAddingGymClass(!isAddingGymClass)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              {isAddingGymClass ? '✕ Close Add Form' : '＋ Add New Gym Program'}
            </button>
          </div>

          {/* SECTION GLOBAL TITLES & ATMOSPHERE IMAGE */}
          <div className="cms-form-grid" style={{ marginBottom: 28, background: 'rgba(255,255,255,0.02)', padding: '18px 20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="cms-form-group">
              <label>Section Title</label>
              <input
                type="text"
                value={content.gym?.sectionTitle || 'GYM & FITNESS'}
                onChange={(e) => updateGymMeta('sectionTitle', e.target.value)}
                placeholder="GYM & FITNESS"
              />
            </div>
            <div className="cms-form-group">
              <label>Section Subtitle</label>
              <input
                type="text"
                value={content.gym?.sectionSubtitle || 'Engineered For Peak Physical Performance'}
                onChange={(e) => updateGymMeta('sectionSubtitle', e.target.value)}
                placeholder="Engineered For Peak Physical Performance"
              />
            </div>
            <div className="cms-form-group full-width">
              <label>Facility Tagline Badge</label>
              <input
                type="text"
                value={content.gym?.tagline || 'STATE-OF-THE-ART EQUIPMENT & BIO-TRACKING'}
                onChange={(e) => updateGymMeta('tagline', e.target.value)}
                placeholder="STATE-OF-THE-ART EQUIPMENT & BIO-TRACKING"
              />
            </div>
            <div className="cms-form-group full-width">
              <ImageUploadField
                label="Gym & Fitness Facility Background / Atmosphere Image (Cloudinary)"
                value={content.gym?.bannerImage}
                onChange={(newUrl) => updateGymMeta('bannerImage', newUrl)}
                defaultImage={gymStrengthImg}
                token={token}
                showToast={showToast}
              />
            </div>
          </div>

          {/* ADD GYM PROGRAM INLINE PANEL */}
          {isAddingGymClass && (
            <div className="cms-trainer-add-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h4 style={{ margin: 0, color: '#FF202B', fontSize: '1.1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                  ⚡ Add New Gym Class / Program
                </h4>
                <button
                  type="button"
                  style={{ background: 'transparent', border: 'none', color: '#94A3B8', fontSize: '1.2rem', cursor: 'pointer' }}
                  onClick={() => setIsAddingGymClass(false)}
                >
                  ✕
                </button>
              </div>

              <div className="cms-trainer-field-grid">
                <div className="cms-trainer-field">
                  <label>Primary Discipline / Category *</label>
                  <select
                    value={newGymClass.category}
                    onChange={(e) => setNewGymClass({ ...newGymClass, category: e.target.value })}
                  >
                    <option value="strength">🏋️ Strength & Hypertrophy</option>
                    <option value="cardio">🏃 Cardio & Stamina</option>
                    <option value="yoga">🧘 Yoga & Mobility</option>
                    <option value="hiit">⚡ HIIT & Tabata</option>
                    <option value="functional">💪 Functional Training</option>
                    <option value="zumba">💃 Zumba & Dance Fitness</option>
                  </select>
                </div>

                <div className="cms-trainer-field">
                  <label>Program / Class Title *</label>
                  <input
                    type="text"
                    value={newGymClass.title}
                    onChange={(e) => setNewGymClass({ ...newGymClass, title: e.target.value })}
                    placeholder="e.g. Olympic Powerlifting & Cleans"
                  />
                </div>

                <div className="cms-trainer-field full-width">
                  <label>Subtitle & Benefits Description *</label>
                  <input
                    type="text"
                    value={newGymClass.subtitle}
                    onChange={(e) => setNewGymClass({ ...newGymClass, subtitle: e.target.value })}
                    placeholder="e.g. Heavy barbell deadlifts, squat mechanics, and raw power"
                  />
                </div>

                <div className="cms-trainer-field">
                  <label>Class Duration</label>
                  <input
                    type="text"
                    value={newGymClass.duration}
                    onChange={(e) => setNewGymClass({ ...newGymClass, duration: e.target.value })}
                    placeholder="e.g. 45 mins"
                  />
                </div>

                <div className="cms-trainer-field">
                  <label>Difficulty Level</label>
                  <input
                    type="text"
                    value={newGymClass.level}
                    onChange={(e) => setNewGymClass({ ...newGymClass, level: e.target.value })}
                    placeholder="e.g. Beginner to Advanced"
                  />
                </div>

                <div className="cms-trainer-field full-width">
                  <ImageUploadField
                    label="Class Cover Image (Upload to Cloudinary)"
                    value={newGymClass.image}
                    onChange={(newUrl) => setNewGymClass({ ...newGymClass, image: newUrl })}
                    defaultImage={gymStrengthImg}
                    token={token}
                    showToast={showToast}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 14, marginTop: 22, paddingTop: 18, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <button
                  type="button"
                  className="btn-cms-publish"
                  onClick={handleSaveNewGymClass}
                  style={{ padding: '10px 24px', fontSize: '0.9rem' }}
                >
                  ✓ Save & Add Gym Program
                </button>
                <button
                  type="button"
                  className="btn-cms-reset"
                  onClick={() => setIsAddingGymClass(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* CATEGORY FILTER TABS & QUICK ADD SHORTCUT */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 14 }}>
            <div>
              <h4 className="cms-subsection-title" style={{ margin: '0 0 4px 0' }}>
                Workout Programs & Class Catalog
              </h4>
              <p style={{ margin: 0, fontSize: '0.78rem', color: '#94A3B8' }}>
                Showing {(content.gym?.classes || DEFAULT_LANDING_CONTENT.gym.classes || []).filter((c) => selectedGymCategoryFilter === 'all' || (c.category || '').toLowerCase() === selectedGymCategoryFilter.toLowerCase()).length} active program(s)
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div className="cms-slide-buttons">
                {[
                  { id: 'all', label: 'All Programs' },
                  { id: 'strength', label: '🏋️ Strength' },
                  { id: 'cardio', label: '🏃 Cardio' },
                  { id: 'yoga', label: '🧘 Yoga' },
                  { id: 'hiit', label: '⚡ HIIT' },
                  { id: 'functional', label: '💪 Functional' },
                  { id: 'zumba', label: '💃 Zumba' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    className={`cms-slide-select-btn ${selectedGymCategoryFilter === tab.id ? 'active' : ''}`}
                    onClick={() => setSelectedGymCategoryFilter(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {!isAddingGymClass && (
                <button
                  type="button"
                  className="btn-cms-add"
                  onClick={() => setIsAddingGymClass(true)}
                  style={{ padding: '8px 14px' }}
                >
                  ＋ Add Program
                </button>
              )}
            </div>
          </div>

          {/* GYM PROGRAMS CARDS GRID */}
          <div className="cms-trainer-grid-container" style={{ marginBottom: 36 }}>
            {(content.gym?.classes || DEFAULT_LANDING_CONTENT.gym.classes || [])
              .filter((c) => selectedGymCategoryFilter === 'all' || (c.category || '').toLowerCase() === selectedGymCategoryFilter.toLowerCase())
              .map((item, idx) => {
                const actualIdx = (content.gym?.classes || DEFAULT_LANDING_CONTENT.gym.classes || []).findIndex((it) => (it.id && it.id === item.id) || it.title === item.title);
                const targetIdx = actualIdx >= 0 ? actualIdx : idx;
                const defaultImg = defaultGymClassImageMap[item.id] || gymCategoryDefaultFallbackMap[item.category] || gymStrengthImg;
                const currentCategory = item.category || 'strength';

                return (
                  <div key={item.id || idx} className="cms-trainer-manage-card">
                    {/* CARD HEADER */}
                    <div className="cms-trainer-card-header">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
                        <span className={`badge-trainer-category ${currentCategory === 'yoga' ? 'yoga' : currentCategory === 'sports' ? 'sports' : 'gym'}`}>
                          {currentCategory.toUpperCase()}
                        </span>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => updateGymClass(targetIdx, 'title', e.target.value)}
                          placeholder="Program Title"
                          style={{
                            fontWeight: 800,
                            fontSize: '1.02rem',
                            color: '#fff',
                            background: 'transparent',
                            border: '1px solid transparent',
                            padding: '4px 8px',
                            borderRadius: '6px',
                            width: 'auto',
                            flex: 1
                          }}
                          onFocus={(e) => {
                            e.target.style.background = '#0E121A';
                            e.target.style.borderColor = 'rgba(255,255,255,0.2)';
                          }}
                          onBlur={(e) => {
                            e.target.style.background = 'transparent';
                            e.target.style.borderColor = 'transparent';
                          }}
                        />
                      </div>

                      <button
                        type="button"
                        className="btn-cms-delete"
                        onClick={() => handleDeleteGymClass(targetIdx)}
                        title="Delete Program"
                      >
                        ✕
                      </button>
                    </div>

                    {/* NEAT STRUCTURED FIELDS */}
                    <div className="cms-trainer-field-grid">
                      <div className="cms-trainer-field">
                        <label>Category</label>
                        <select
                          value={currentCategory}
                          onChange={(e) => updateGymClass(targetIdx, 'category', e.target.value)}
                        >
                          <option value="strength">🏋️ Strength</option>
                          <option value="cardio">🏃 Cardio</option>
                          <option value="yoga">🧘 Yoga</option>
                          <option value="hiit">⚡ HIIT</option>
                          <option value="functional">💪 Functional</option>
                          <option value="zumba">💃 Zumba</option>
                        </select>
                      </div>

                      <div className="cms-trainer-field">
                        <label>Duration</label>
                        <input
                          type="text"
                          value={item.duration || '45 mins'}
                          onChange={(e) => updateGymClass(targetIdx, 'duration', e.target.value)}
                          placeholder="45 mins"
                        />
                      </div>

                      <div className="cms-trainer-field">
                        <label>Difficulty Level</label>
                        <input
                          type="text"
                          value={item.level || 'All Levels'}
                          onChange={(e) => updateGymClass(targetIdx, 'level', e.target.value)}
                          placeholder="All Levels"
                        />
                      </div>

                      <div className="cms-trainer-field">
                        <label>Short Subtitle</label>
                        <input
                          type="text"
                          value={item.subtitle || ''}
                          onChange={(e) => updateGymClass(targetIdx, 'subtitle', e.target.value)}
                          placeholder="Program subtitle..."
                        />
                      </div>
                    </div>

                    {/* PROGRAM COVER PHOTO CLOUDINARY UPLOADER */}
                    <ImageUploadField
                      label={`${item.title || 'Program'} Cover Image (Cloudinary)`}
                      value={item.image}
                      onChange={(newUrl) => updateGymClass(targetIdx, 'image', newUrl)}
                      defaultImage={defaultImg}
                      token={token}
                      showToast={showToast}
                    />
                  </div>
                );
              })}
          </div>

          {/* FACILITY LIVE METRICS */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h4 className="cms-subsection-title" style={{ margin: 0 }}>
              Live Facility Metrics & Badges
            </h4>
            <button
              type="button"
              className="btn-cms-add"
              onClick={handleAddGymStat}
            >
              ＋ Add Facility Metric
            </button>
          </div>
          <div className="cms-stats-edit-grid" style={{ marginBottom: 36 }}>
            {(content.gym?.stats || DEFAULT_LANDING_CONTENT.gym.stats || []).map((stat, idx) => (
              <div key={idx} className="cms-stat-edit-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#FF202B' }}>Metric #{idx + 1}</span>
                  <button
                    type="button"
                    className="btn-cms-delete"
                    onClick={() => handleDeleteGymStat(idx)}
                    title="Delete Metric"
                  >
                    ✕
                  </button>
                </div>
                <label>Metric Label</label>
                <input
                  type="text"
                  value={stat.label}
                  onChange={(e) => updateGymStat(idx, 'label', e.target.value)}
                  placeholder="e.g. Floor Area"
                />
                <label style={{ marginTop: 8 }}>Displayed Metric Value</label>
                <input
                  type="text"
                  value={stat.value}
                  onChange={(e) => updateGymStat(idx, 'value', e.target.value)}
                  placeholder="e.g. 15,000+ sq.ft"
                />
              </div>
            ))}
          </div>

          {/* SPECIALIZED TRAINING ZONES */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h4 className="cms-subsection-title" style={{ margin: 0 }}>
              Specialized Training Zones
            </h4>
            <button
              type="button"
              className="btn-cms-add"
              onClick={handleAddGymFeature}
            >
              ＋ Add Training Zone
            </button>
          </div>
          <div className="cms-items-list-grid">
            {(content.gym?.features || DEFAULT_LANDING_CONTENT.gym.features || []).map((feat, idx) => (
              <div key={idx} className="cms-item-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#FF202B' }}>Zone #{idx + 1}</span>
                  <button
                    type="button"
                    className="btn-cms-delete"
                    onClick={() => handleDeleteGymFeature(idx)}
                    title="Delete Zone"
                  >
                    ✕
                  </button>
                </div>
                <label>Zone Title</label>
                <input
                  type="text"
                  value={feat.title}
                  onChange={(e) => updateGymFeature(idx, 'title', e.target.value)}
                  placeholder="e.g. Hypertrophy & Strength Zone"
                  style={{ marginBottom: 8 }}
                />
                <label>Description & Features</label>
                <textarea
                  rows="2"
                  value={feat.desc}
                  onChange={(e) => updateGymFeature(idx, 'desc', e.target.value)}
                  placeholder="Zone description..."
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: MEET OUR TRAINERS */}
      {activeSubTab === 'trainers' && (
        <div className="cms-card-section">
          {/* PROMINENT TOP HERO BANNER */}
          <div className="cms-trainer-header-banner">
            <div className="banner-info">
              <h4>🥋 Trainers & Coaches Roster Management</h4>
              <p>Add, customize, and categorize world-class coaches across Gym, Sports, and Yoga with Cloudinary profile photos.</p>
            </div>
            <button
              type="button"
              className="btn-add-trainer-prominent"
              onClick={() => setIsAddingTrainer(!isAddingTrainer)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              {isAddingTrainer ? '✕ Close Add Form' : '＋ Add New Trainer'}
            </button>
          </div>

          {/* SECTION GLOBAL TITLES & ATMOSPHERE IMAGE */}
          <div className="cms-form-grid" style={{ marginBottom: 28, background: 'rgba(255,255,255,0.02)', padding: '18px 20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="cms-form-group">
              <label>Section Header Title</label>
              <input
                type="text"
                value={content.trainers?.sectionTitle || 'MEET OUR TRAINERS'}
                onChange={(e) => updateTrainersMeta('sectionTitle', e.target.value)}
                placeholder="MEET OUR TRAINERS"
              />
            </div>

            <div className="cms-form-group">
              <label>Section Subtitle</label>
              <input
                type="text"
                value={content.trainers?.sectionSubtitle || 'World-Class Coaches Dedicated to Your Peak Performance'}
                onChange={(e) => updateTrainersMeta('sectionSubtitle', e.target.value)}
                placeholder="World-Class Coaches Dedicated to Your Peak Performance"
              />
            </div>

            <div className="cms-form-group full-width">
              <ImageUploadField
                label="Trainers Section Background Atmosphere Image (Cloudinary)"
                value={content.trainers?.bannerBgImage}
                onChange={(newUrl) => updateTrainersMeta('bannerBgImage', newUrl)}
                defaultImage={trainersBgImg}
                token={token}
                showToast={showToast}
              />
            </div>
          </div>

          {/* ADD TRAINER INLINE PANEL */}
          {isAddingTrainer && (
            <div className="cms-trainer-add-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h4 style={{ margin: 0, color: '#FF202B', fontSize: '1.1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                  ⚡ Add New Trainer / Coach Profile
                </h4>
                <button
                  type="button"
                  style={{ background: 'transparent', border: 'none', color: '#94A3B8', fontSize: '1.2rem', cursor: 'pointer' }}
                  onClick={() => setIsAddingTrainer(false)}
                >
                  ✕
                </button>
              </div>

              <div className="cms-trainer-field-grid">
                <div className="cms-trainer-field">
                  <label>Primary Category *</label>
                  <select
                    value={newTrainer.category}
                    onChange={(e) => setNewTrainer({ ...newTrainer, category: e.target.value })}
                  >
                    <option value="gym">🏋️ Gym & Fitness (Hypertrophy / Strength)</option>
                    <option value="sports">🏸 Sports Arena (Badminton, Cricket, Swimming, etc.)</option>
                    <option value="yoga">🧘 Yoga & Mindfulness (Vinyasa / Breathwork)</option>
                  </select>
                </div>

                <div className="cms-trainer-field">
                  <label>Trainer Full Name *</label>
                  <input
                    type="text"
                    value={newTrainer.name}
                    onChange={(e) => setNewTrainer({ ...newTrainer, name: e.target.value })}
                    placeholder="e.g. Vikram Malhotra"
                  />
                </div>

                <div className="cms-trainer-field">
                  <label>Role / Specialty Title *</label>
                  <input
                    type="text"
                    value={newTrainer.role}
                    onChange={(e) => setNewTrainer({ ...newTrainer, role: e.target.value })}
                    placeholder="e.g. Head Olympic Weightlifting Coach"
                  />
                </div>

                <div className="cms-trainer-field">
                  <label>Hero Ribbon / Badge Text</label>
                  <input
                    type="text"
                    value={newTrainer.tag}
                    onChange={(e) => setNewTrainer({ ...newTrainer, tag: e.target.value })}
                    placeholder="e.g. NATIONAL POWERLIFTING CHAMPION"
                  />
                </div>

                <div className="cms-trainer-field">
                  <label>Experience</label>
                  <input
                    type="text"
                    value={newTrainer.experience}
                    onChange={(e) => setNewTrainer({ ...newTrainer, experience: e.target.value })}
                    placeholder="e.g. 8+ Years Experience"
                  />
                </div>

                <div className="cms-trainer-field">
                  <label>Rating (e.g. 4.9)</label>
                  <input
                    type="text"
                    value={newTrainer.rating}
                    onChange={(e) => setNewTrainer({ ...newTrainer, rating: e.target.value })}
                    placeholder="4.9"
                  />
                </div>

                <div className="cms-trainer-field full-width">
                  <label>Bio / Background Description</label>
                  <textarea
                    rows="3"
                    value={newTrainer.bio}
                    onChange={(e) => setNewTrainer({ ...newTrainer, bio: e.target.value })}
                    placeholder="Describe their coaching experience, achievements, and unique training philosophy..."
                  />
                </div>

                <div className="cms-trainer-field">
                  <label>Specialties (Comma Separated)</label>
                  <input
                    type="text"
                    value={newTrainer.specialties}
                    onChange={(e) => setNewTrainer({ ...newTrainer, specialties: e.target.value })}
                    placeholder="Hypertrophy, Power Cleans, Deadlift Form"
                  />
                </div>

                <div className="cms-trainer-field">
                  <label>Certifications (Comma Separated)</label>
                  <input
                    type="text"
                    value={newTrainer.certifications}
                    onChange={(e) => setNewTrainer({ ...newTrainer, certifications: e.target.value })}
                    placeholder="NSCA-CSCS, ACE Certified, ISSA Master"
                  />
                </div>

                <div className="cms-trainer-field full-width">
                  <label>Available Booking Slots (Comma Separated)</label>
                  <input
                    type="text"
                    value={newTrainer.slots}
                    onChange={(e) => setNewTrainer({ ...newTrainer, slots: e.target.value })}
                    placeholder="06:00 AM - 07:30 AM, 08:00 AM - 09:30 AM, 05:30 PM - 07:00 PM"
                  />
                </div>

                <div className="cms-trainer-field full-width">
                  <ImageUploadField
                    label="Trainer Profile Photo (Upload to Cloudinary)"
                    value={newTrainer.image}
                    onChange={(newUrl) => setNewTrainer({ ...newTrainer, image: newUrl })}
                    defaultImage={trainerRohitImg}
                    token={token}
                    showToast={showToast}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 14, marginTop: 22, paddingTop: 18, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <button
                  type="button"
                  className="btn-cms-publish"
                  onClick={handleSaveNewTrainer}
                  style={{ padding: '10px 24px', fontSize: '0.9rem' }}
                >
                  ✓ Save & Add Trainer to Roster
                </button>
                <button
                  type="button"
                  className="btn-cms-reset"
                  onClick={() => setIsAddingTrainer(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* CATEGORY FILTER TABS & QUICK ADD SHORTCUT */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 14 }}>
            <div>
              <h4 className="cms-subsection-title" style={{ margin: '0 0 4px 0' }}>
                Coaches & Personal Trainers Roster
              </h4>
              <p style={{ margin: 0, fontSize: '0.78rem', color: '#94A3B8' }}>
                Showing {(content.trainers?.items || DEFAULT_LANDING_CONTENT.trainers.items || []).filter((t) => selectedTrainerCategoryFilter === 'all' || (t.category || '').toLowerCase() === selectedTrainerCategoryFilter.toLowerCase()).length} active trainer(s)
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div className="cms-slide-buttons">
                {[
                  { id: 'all', label: 'All Coaches' },
                  { id: 'gym', label: '🏋️ Gym' },
                  { id: 'sports', label: '🏸 Sports' },
                  { id: 'yoga', label: '🧘 Yoga' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    className={`cms-slide-select-btn ${selectedTrainerCategoryFilter === tab.id ? 'active' : ''}`}
                    onClick={() => setSelectedTrainerCategoryFilter(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {!isAddingTrainer && (
                <button
                  type="button"
                  className="btn-cms-add"
                  onClick={() => setIsAddingTrainer(true)}
                  style={{ padding: '8px 14px' }}
                >
                  ＋ Add Trainer
                </button>
              )}
            </div>
          </div>

          {/* TRAINER ITEMS LIST */}
          <div className="cms-trainer-grid-container">
            {(content.trainers?.items || DEFAULT_LANDING_CONTENT.trainers.items || [])
              .filter((t) => selectedTrainerCategoryFilter === 'all' || (t.category || '').toLowerCase() === selectedTrainerCategoryFilter.toLowerCase())
              .map((trainer, idx) => {
                const actualIdx = (content.trainers?.items || DEFAULT_LANDING_CONTENT.trainers.items || []).findIndex((it) => (it.id && it.id === trainer.id) || it.name === trainer.name);
                const targetIdx = actualIdx >= 0 ? actualIdx : idx;
                const defaultImg = defaultTrainerImageMap[trainer.id] || trainerRohitImg;
                const currentCategory = trainer.category || 'gym';

                return (
                  <div key={trainer.id || idx} className="cms-trainer-manage-card">
                    {/* CARD HEADER */}
                    <div className="cms-trainer-card-header">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
                        <span className={`badge-trainer-category ${currentCategory}`}>
                          {currentCategory === 'gym' ? '🏋️ GYM' : currentCategory === 'yoga' ? '🧘 YOGA' : '🏸 SPORTS'}
                        </span>
                        <input
                          type="text"
                          value={trainer.name}
                          onChange={(e) => updateTrainerItem(targetIdx, 'name', e.target.value)}
                          placeholder="Trainer Name"
                          style={{
                            fontWeight: 800,
                            fontSize: '1.02rem',
                            color: '#fff',
                            background: 'transparent',
                            border: '1px solid transparent',
                            padding: '4px 8px',
                            borderRadius: '6px',
                            width: 'auto',
                            flex: 1
                          }}
                          onFocus={(e) => {
                            e.target.style.background = '#0E121A';
                            e.target.style.borderColor = 'rgba(255,255,255,0.2)';
                          }}
                          onBlur={(e) => {
                            e.target.style.background = 'transparent';
                            e.target.style.borderColor = 'transparent';
                          }}
                        />
                      </div>

                      <button
                        type="button"
                        className="btn-cms-delete"
                        onClick={() => handleDeleteTrainer(targetIdx)}
                        title="Delete Trainer"
                      >
                        ✕
                      </button>
                    </div>

                    {/* NEAT STRUCTURED FIELDS */}
                    <div className="cms-trainer-field-grid">
                      <div className="cms-trainer-field">
                        <label>Category</label>
                        <select
                          value={currentCategory}
                          onChange={(e) => updateTrainerItem(targetIdx, 'category', e.target.value)}
                        >
                          <option value="gym">🏋️ Gym</option>
                          <option value="sports">🏸 Sports</option>
                          <option value="yoga">🧘 Yoga</option>
                        </select>
                      </div>

                      <div className="cms-trainer-field">
                        <label>Role / Specialty</label>
                        <input
                          type="text"
                          value={trainer.role || ''}
                          onChange={(e) => updateTrainerItem(targetIdx, 'role', e.target.value)}
                          placeholder="e.g. Strength & Conditioning"
                        />
                      </div>

                      <div className="cms-trainer-field">
                        <label>Tag / Hero Ribbon</label>
                        <input
                          type="text"
                          value={trainer.tag || ''}
                          onChange={(e) => updateTrainerItem(targetIdx, 'tag', e.target.value)}
                          placeholder="e.g. ELITE STRENGTH & HYPERTROPHY"
                        />
                      </div>

                      <div className="cms-trainer-field">
                        <label>Experience</label>
                        <input
                          type="text"
                          value={trainer.experience || ''}
                          onChange={(e) => updateTrainerItem(targetIdx, 'experience', e.target.value)}
                          placeholder="e.g. 8+ Years Experience"
                        />
                      </div>

                      <div className="cms-trainer-field full-width">
                        <label>Bio Description</label>
                        <textarea
                          rows="2"
                          value={trainer.bio || ''}
                          onChange={(e) => updateTrainerItem(targetIdx, 'bio', e.target.value)}
                          placeholder="Trainer bio description..."
                        />
                      </div>
                    </div>

                    {/* PROFILE PHOTO CLOUDINARY UPLOADER */}
                    <ImageUploadField
                      label={`${trainer.name || 'Trainer'} Profile Photo (Cloudinary)`}
                      value={trainer.image}
                      onChange={(newUrl) => updateTrainerItem(targetIdx, 'image', newUrl)}
                      defaultImage={defaultImg}
                      token={token}
                      showToast={showToast}
                    />
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* SUB-TAB 5: MEMBERSHIP PLANS & RATES */}
      {activeSubTab === 'memberships' && (
        <div className="cms-card-section">
          {/* PROMINENT TOP HERO BANNER */}
          <div className="cms-trainer-header-banner">
            <div className="banner-info">
              <h4>💎 Membership Tiers & Pricing Plans Management</h4>
              <p>Configure pricing for Monthly, Quarterly, and Yearly cycles, feature bullet lists, and popular ribbons across Gym & Sports tiers.</p>
            </div>
            <button
              type="button"
              className="btn-add-trainer-prominent"
              onClick={() => setIsAddingPlan(!isAddingPlan)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              {isAddingPlan ? '✕ Close Add Form' : '＋ Add New Membership Tier'}
            </button>
          </div>

          {/* SECTION GLOBAL TITLES */}
          <div className="cms-form-grid" style={{ marginBottom: 28, background: 'rgba(255,255,255,0.02)', padding: '18px 20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="cms-form-group">
              <label>Section Header Title</label>
              <input
                type="text"
                value={content.memberships?.sectionTitle || 'CHOOSE YOUR PLAN'}
                onChange={(e) => updateMembershipMeta('sectionTitle', e.target.value)}
                placeholder="CHOOSE YOUR PLAN"
              />
            </div>
            <div className="cms-form-group">
              <label>Section Subtitle</label>
              <input
                type="text"
                value={content.memberships?.sectionSubtitle || 'Flexible plans for every fitness goal.'}
                onChange={(e) => updateMembershipMeta('sectionSubtitle', e.target.value)}
                placeholder="Flexible plans for every fitness goal."
              />
            </div>
          </div>

          {/* ADD PLAN INLINE PANEL */}
          {isAddingPlan && (
            <div className="cms-trainer-add-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h4 style={{ margin: 0, color: '#FF202B', fontSize: '1.1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                  ⚡ Add New Membership Plan Tier
                </h4>
                <button
                  type="button"
                  style={{ background: 'transparent', border: 'none', color: '#94A3B8', fontSize: '1.2rem', cursor: 'pointer' }}
                  onClick={() => setIsAddingPlan(false)}
                >
                  ✕
                </button>
              </div>

              <div className="cms-trainer-field-grid">
                <div className="cms-trainer-field">
                  <label>Membership Category *</label>
                  <select
                    value={newPlan.category}
                    onChange={(e) => setNewPlan({ ...newPlan, category: e.target.value })}
                  >
                    <option value="gym">🏋️ Gym & Fitness Membership</option>
                    <option value="sports">🏸 Sports Arena Pass</option>
                  </select>
                </div>

                <div className="cms-trainer-field">
                  <label>Plan Name *</label>
                  <input
                    type="text"
                    value={newPlan.name}
                    onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
                    placeholder="e.g. VIP Elite Athlete"
                  />
                </div>

                <div className="cms-trainer-field">
                  <label>Target Audience Subtitle</label>
                  <input
                    type="text"
                    value={newPlan.subtitle}
                    onChange={(e) => setNewPlan({ ...newPlan, subtitle: e.target.value })}
                    placeholder="e.g. For competitive athletes & regulars"
                  />
                </div>

                <div className="cms-trainer-field" style={{ justifyContent: 'center' }}>
                  <label>Feature Highlight</label>
                  <label className="cms-popular-toggle" style={{ marginTop: 6, fontSize: '0.85rem' }}>
                    <input
                      type="checkbox"
                      checked={newPlan.popular || false}
                      onChange={(e) => setNewPlan({ ...newPlan, popular: e.target.checked })}
                    />
                    ⭐ Mark as "Most Popular" Ribbon
                  </label>
                </div>

                <div className="cms-trainer-field">
                  <label>Monthly Price (₹) *</label>
                  <input
                    type="text"
                    value={newPlan.monthlyPrice}
                    onChange={(e) => setNewPlan({ ...newPlan, monthlyPrice: e.target.value })}
                    placeholder="2,499"
                  />
                </div>

                <div className="cms-trainer-field">
                  <label>Quarterly Price (₹)</label>
                  <input
                    type="text"
                    value={newPlan.quarterlyPrice}
                    onChange={(e) => setNewPlan({ ...newPlan, quarterlyPrice: e.target.value })}
                    placeholder="6,499"
                  />
                </div>

                <div className="cms-trainer-field">
                  <label>Yearly Price (₹)</label>
                  <input
                    type="text"
                    value={newPlan.yearlyPrice}
                    onChange={(e) => setNewPlan({ ...newPlan, yearlyPrice: e.target.value })}
                    placeholder="22,999"
                  />
                </div>

                <div className="cms-trainer-field full-width">
                  <label>Features & Inclusions (1 item per line or comma-separated)</label>
                  <textarea
                    rows="3"
                    value={newPlan.features}
                    onChange={(e) => setNewPlan({ ...newPlan, features: e.target.value })}
                    placeholder="Gym Access&#10;Group Fitness Classes&#10;Locker & Shower Access&#10;Free Guest Passes"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 14, marginTop: 22, paddingTop: 18, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <button
                  type="button"
                  className="btn-cms-publish"
                  onClick={handleSaveNewPlan}
                  style={{ padding: '10px 24px', fontSize: '0.9rem' }}
                >
                  ✓ Save & Add Membership Tier
                </button>
                <button
                  type="button"
                  className="btn-cms-reset"
                  onClick={() => setIsAddingPlan(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* CATEGORY SWITCHER & QUICK ADD SHORTCUT */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 14 }}>
            <div>
              <h4 className="cms-subsection-title" style={{ margin: '0 0 4px 0' }}>
                Active Membership Packages
              </h4>
              <p style={{ margin: 0, fontSize: '0.78rem', color: '#94A3B8' }}>
                Managing {activeMembershipTab === 'gym' ? 'Gym & Fitness' : 'Sports Arena'} packages ({(content.memberships?.[activeMembershipTab] || DEFAULT_LANDING_CONTENT.memberships[activeMembershipTab] || []).length} active tier(s))
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div className="cms-slide-buttons">
                <button
                  className={`cms-slide-select-btn ${activeMembershipTab === 'gym' ? 'active' : ''}`}
                  onClick={() => setActiveMembershipTab('gym')}
                >
                  🏋️ Gym & Fitness Plans
                </button>
                <button
                  className={`cms-slide-select-btn ${activeMembershipTab === 'sports' ? 'active' : ''}`}
                  onClick={() => setActiveMembershipTab('sports')}
                >
                  🏸 Sports Arena Passes
                </button>
              </div>

              {!isAddingPlan && (
                <button
                  type="button"
                  className="btn-cms-add"
                  onClick={() => {
                    setNewPlan((p) => ({ ...p, category: activeMembershipTab }));
                    setIsAddingPlan(true);
                  }}
                  style={{ padding: '8px 14px' }}
                >
                  ＋ Add Plan
                </button>
              )}
            </div>
          </div>

          {/* MEMBERSHIP PLAN CARDS GRID */}
          <div className="cms-trainer-grid-container">
            {(content.memberships?.[activeMembershipTab] || DEFAULT_LANDING_CONTENT.memberships[activeMembershipTab] || []).map((plan, idx) => (
              <div key={plan.id || idx} className={`cms-plan-card ${plan.popular ? 'popular' : ''}`}>
                <div className="cms-trainer-card-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
                    <span className={`badge-trainer-category ${plan.popular ? 'gym' : 'sports'}`}>
                      {plan.popular ? '⭐ POPULAR' : 'TIER'}
                    </span>
                    <input
                      type="text"
                      className="cms-plan-name-input"
                      value={plan.name}
                      onChange={(e) => updateMembershipPlan(activeMembershipTab, idx, 'name', e.target.value)}
                      placeholder="Plan Name"
                      style={{
                        fontWeight: 800,
                        fontSize: '1.05rem',
                        color: '#fff',
                        background: 'transparent',
                        border: '1px solid transparent',
                        padding: '4px 8px',
                        borderRadius: '6px',
                        width: 'auto',
                        flex: 1
                      }}
                      onFocus={(e) => {
                        e.target.style.background = '#0E121A';
                        e.target.style.borderColor = 'rgba(255,255,255,0.2)';
                      }}
                      onBlur={(e) => {
                        e.target.style.background = 'transparent';
                        e.target.style.borderColor = 'transparent';
                      }}
                    />
                  </div>

                  <label className="cms-popular-toggle" title="Toggle Most Popular badge">
                    <input
                      type="checkbox"
                      checked={plan.popular || false}
                      onChange={(e) => updateMembershipPlan(activeMembershipTab, idx, 'popular', e.target.checked)}
                    />
                    ★ Popular
                  </label>

                  <button
                    type="button"
                    className="btn-cms-delete"
                    onClick={() => handleDeleteMembershipPlan(activeMembershipTab, idx)}
                    title="Delete Plan"
                  >
                    ✕
                  </button>
                </div>

                <div className="cms-trainer-field full-width">
                  <label>Subtitle / Target Audience</label>
                  <input
                    type="text"
                    value={plan.subtitle || ''}
                    onChange={(e) => updateMembershipPlan(activeMembershipTab, idx, 'subtitle', e.target.value)}
                    placeholder="Subtitle (e.g. For regulars)"
                  />
                </div>

                <div className="cms-plan-prices">
                  <div className="cms-price-input-row">
                    <span>Monthly (₹):</span>
                    <input
                      type="text"
                      value={plan.monthlyPrice || ''}
                      onChange={(e) => updateMembershipPlan(activeMembershipTab, idx, 'monthlyPrice', e.target.value)}
                      placeholder="1,499"
                    />
                  </div>
                  <div className="cms-price-input-row">
                    <span>Quarterly (₹):</span>
                    <input
                      type="text"
                      value={plan.quarterlyPrice || ''}
                      onChange={(e) => updateMembershipPlan(activeMembershipTab, idx, 'quarterlyPrice', e.target.value)}
                      placeholder="3,999"
                    />
                  </div>
                  <div className="cms-price-input-row">
                    <span>Yearly (₹):</span>
                    <input
                      type="text"
                      value={plan.yearlyPrice || ''}
                      onChange={(e) => updateMembershipPlan(activeMembershipTab, idx, 'yearlyPrice', e.target.value)}
                      placeholder="13,999"
                    />
                  </div>
                </div>

                <div className="cms-trainer-field full-width">
                  <label>Features & Inclusions (1 per line):</label>
                  <textarea
                    rows="4"
                    value={(plan.features || []).join('\n')}
                    onChange={(e) => {
                      const lines = e.target.value.split('\n');
                      updateMembershipPlan(activeMembershipTab, idx, 'features', lines);
                    }}
                    placeholder="Gym Access&#10;Group Classes&#10;Locker Facility"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 6: CONTACT, LOCATION & FOOTER */}
      {activeSubTab === 'contact' && (
        <div className="cms-card-section">
          <div className="cms-section-header">
            <div>
              <h3>Arena Contact Numbers, Address & Social Profiles</h3>
              <p>Configure customer support hotlines, arena location address, operating hours, tagline, and social media links.</p>
            </div>
          </div>

          <div className="cms-form-grid">
            <div className="cms-form-group">
              <label>Primary Phone / WhatsApp Hotline</label>
              <input
                type="text"
                value={content.contact?.phone || ''}
                onChange={(e) => updateContact('phone', e.target.value)}
                placeholder="+91 98765 43210"
              />
            </div>

            <div className="cms-form-group">
              <label>Alternate Booking Hotline</label>
              <input
                type="text"
                value={content.contact?.altPhone || ''}
                onChange={(e) => updateContact('altPhone', e.target.value)}
                placeholder="+91 87654 32109"
              />
            </div>

            <div className="cms-form-group">
              <label>General Inquiries Email</label>
              <input
                type="email"
                value={content.contact?.email || ''}
                onChange={(e) => updateContact('email', e.target.value)}
                placeholder="contact@pamsfitness.com"
              />
            </div>

            <div className="cms-form-group">
              <label>Member Support & Billing Email</label>
              <input
                type="email"
                value={content.contact?.supportEmail || ''}
                onChange={(e) => updateContact('supportEmail', e.target.value)}
                placeholder="support@pamsfitness.com"
              />
            </div>

            <div className="cms-form-group full-width">
              <label>Brand Tagline</label>
              <input
                type="text"
                value={content.contact?.tagline || ''}
                onChange={(e) => updateContact('tagline', e.target.value)}
                placeholder="Elevate your body and mind with our state-of-the-art gyms, multi-sport arenas, and elite trainers."
              />
            </div>

            <div className="cms-form-group full-width">
              <label>Arena Physical Address</label>
              <input
                type="text"
                value={content.contact?.address || ''}
                onChange={(e) => updateContact('address', e.target.value)}
                placeholder="Plot 42, Silicon Valley Sports Arena, Hitech City Main Road, Hyderabad, Telangana 500081"
              />
            </div>

            <div className="cms-form-group full-width">
              <label>Facility Operating Timings</label>
              <input
                type="text"
                value={content.contact?.workingHours || ''}
                onChange={(e) => updateContact('workingHours', e.target.value)}
                placeholder="Monday – Sunday: 5:00 AM – 11:00 PM"
              />
            </div>

            <div className="cms-form-group">
              <label>Instagram Handle URL</label>
              <input
                type="text"
                value={content.contact?.instagram || ''}
                onChange={(e) => updateContact('instagram', e.target.value)}
                placeholder="https://instagram.com/pams_fitness"
              />
            </div>

            <div className="cms-form-group">
              <label>Facebook Page URL</label>
              <input
                type="text"
                value={content.contact?.facebook || ''}
                onChange={(e) => updateContact('facebook', e.target.value)}
                placeholder="https://facebook.com/pamsfitness"
              />
            </div>

            <div className="cms-form-group">
              <label>X / Twitter URL</label>
              <input
                type="text"
                value={content.contact?.twitter || ''}
                onChange={(e) => updateContact('twitter', e.target.value)}
                placeholder="https://x.com/pamsfitness"
              />
            </div>

            <div className="cms-form-group">
              <label>YouTube Channel URL</label>
              <input
                type="text"
                value={content.contact?.youtube || ''}
                onChange={(e) => updateContact('youtube', e.target.value)}
                placeholder="https://youtube.com/@pamsfitness"
              />
            </div>

            <div className="cms-form-group full-width">
              <label>Footer Copyright Statement</label>
              <input
                type="text"
                value={content.contact?.copyrightText || ''}
                onChange={(e) => updateContact('copyrightText', e.target.value)}
                placeholder="© 2026 PAMS Fitness & Sports Arena. All Rights Reserved."
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
