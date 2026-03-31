<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      class="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-modal-title"
      @click.self="$emit('update:modelValue', false)"
    >
      <div
        class="w-full max-w-6xl h-[90vh] rounded-2xl bg-white shadow-2xl flex flex-col overflow-hidden"
        @click.stop
      >
        <!-- Header -->
        <div class="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
          <h2
            id="location-modal-title"
            class="text-xl sm:text-2xl font-semibold text-gray-900"
            :class="isRTL ? 'text-right' : 'text-left'"
          >
            {{ t('modals.location.title') }}
          </h2>
          <button
            type="button"
            class="text-gray-500 hover:text-gray-700 transition p-2 rounded-lg hover:bg-gray-100"
            @click="$emit('update:modelValue', false)"
            :aria-label="t('modals.location.close')"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        <!-- Map Container -->
        <div class="flex-1 relative overflow-hidden">
          <div
            ref="mapContainer"
            class="w-full h-full bg-gray-100"
          ></div>
        </div>
        
        <!-- Footer with action buttons -->
        <div class="p-4 sm:p-6 border-t border-gray-200 flex items-center gap-3" :class="isRTL ? 'justify-end' : 'justify-start'">
          <button
            type="button"
            class="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg transition"
            @click="$emit('update:modelValue', false)"
          >
            {{ t('modals.location.cancel') }}
          </button>
          <button
            type="button"
            :disabled="!selectedLocation"
            class="px-5 py-2 text-sm font-semibold text-white bg-[#15c472] rounded-lg shadow hover:bg-[#12a866] transition disabled:opacity-50 disabled:cursor-not-allowed"
            @click="confirmLocation"
          >
            {{ t('modals.location.save_location') }}
          </button>
        </div>
      </div>
    </div>
    
    <!-- Location Details Dialog -->
    <Teleport to="body">
      <div
        v-if="showLocationDialog && selectedLocation"
        class="fixed inset-0 z-[60] flex items-center justify-center bg-black/20 px-4"
        @click.self="closeLocationDialog"
      >
        <div
          class="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full animate-modal-fade"
          @click.stop
        >
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-900" :class="isRTL ? 'text-right' : 'text-left'">{{ t('modals.location.location_details') }}</h3>
            <button
              type="button"
              class="text-gray-400 hover:text-gray-600 transition"
              @click="closeLocationDialog"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
          
          <div class="space-y-3">
            <div>
              <label class="text-sm font-medium text-gray-700" :class="isRTL ? 'text-right' : 'text-left'">{{ t('modals.location.latitude') }}</label>
              <p class="text-sm text-gray-900" :class="isRTL ? 'text-right' : 'text-left'">{{ selectedLocation.lat.toFixed(6) }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-700" :class="isRTL ? 'text-right' : 'text-left'">{{ t('modals.location.longitude') }}</label>
              <p class="text-sm text-gray-900" :class="isRTL ? 'text-right' : 'text-left'">{{ selectedLocation.lng.toFixed(6) }}</p>
            </div>
            <div v-if="selectedLocation.address">
              <label class="text-sm font-medium text-gray-700" :class="isRTL ? 'text-right' : 'text-left'">{{ t('modals.location.address') }}</label>
              <p class="text-sm text-gray-900" :class="isRTL ? 'text-right' : 'text-left'">{{ selectedLocation.address }}</p>
            </div>
          </div>
          
          <div class="mt-6 flex gap-3" :class="isRTL ? 'flex-row' : 'flex-row-reverse'">
            <button
              type="button"
              class="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
              @click="closeLocationDialog"
            >
              {{ t('modals.location.cancel') }}
            </button>
            <button
              type="button"
              class="flex-1 px-4 py-2 bg-[#15c472] text-white rounded-lg text-sm font-medium hover:bg-[#12a866] transition"
              @click="confirmLocation"
            >
              {{ t('modals.location.confirm') }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </Teleport>
</template>

<script setup>
import { ref, watch, onUnmounted, nextTick, computed } from "vue";

const { t, locale } = useI18n();
const isRTL = computed(() => locale.value === "ar");
const { loadGoogleMaps } = useGoogleMapsLoader();

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  products: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(["update:modelValue", "confirm", "showNearestProduct"]);

const mapContainer = ref(null);
const map = ref(null);
const selectedLocation = ref(null);
const showLocationDialog = ref(false);
const selectedMarker = ref(null);
const existingMarkers = ref([]);
const userLocationMarker = ref(null);
const userCurrentLocation = ref(null);
const infoWindows = ref([]);
const geocoder = ref(null);

// Default center (Saudi Arabia)
const defaultCenter = { lat: 24.7136, lng: 46.6753 }; // Riyadh

// Get product pins from props
const productPins = computed(() => {
  return props.products
    .filter(product => product.lat && product.lng)
    .map(product => ({
      id: product.id,
      lat: parseFloat(product.lat),
      lng: parseFloat(product.lng),
      name: product.title,
      price: product.price,
      location: product.location,
      image: product.image,
      product: product,
    }));
});

// Calculate distance between two points using Haversine formula (in km)
const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Find nearest product to given location
const findNearestProduct = (lat, lng) => {
  if (productPins.value.length === 0) return null;
  
  let nearest = null;
  let minDistance = Infinity;
  
  productPins.value.forEach(pin => {
    const distance = calculateDistance(lat, lng, pin.lat, pin.lng);
    if (distance < minDistance) {
      minDistance = distance;
      nearest = { ...pin, distance: distance.toFixed(2) };
    }
  });
  
  return nearest;
};

// Get user's current location
const getUserLocation = () => {
  return new Promise((resolve, reject) => {
    if (!process.client || !navigator.geolocation) {
      reject(new Error('Geolocation not available'));
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        reject(error);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  });
};

// Create custom icon for existing pins (teal with yellow dot)
const createTealIcon = (maps) => {
  return {
    url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="#14b8a6">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
      </svg>
    `),
    scaledSize: new maps.Size(32, 32),
    anchor: new maps.Point(16, 32),
  };
};

// Create custom icon for selected pin (red with yellow dot)
const createRedIcon = (maps) => {
  return {
    url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="#dc2626">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
      </svg>
    `),
    scaledSize: new maps.Size(32, 32),
    anchor: new maps.Point(16, 32),
  };
};

// Create custom icon for user location (blue pulsing icon)
const createUserLocationIcon = (maps) => {
  return {
    path: maps.SymbolPath.CIRCLE,
    scale: 10,
    fillColor: '#3b82f6',
    fillOpacity: 1,
    strokeColor: '#ffffff',
    strokeWeight: 3,
  };
};

const showNearestProductPopup = (location, maps) => {
  // Find nearest product
  const nearest = findNearestProduct(location.lat, location.lng);
  
  if (nearest && userLocationMarker.value) {
    const ownerAvatar = nearest.product?.owner?.avatar || nearest.product?.user?.avatar || '';
    const ownerName = nearest.product?.owner?.name || nearest.product?.user?.name || 'مستخدم';
    const rating = nearest.product?.rating || nearest.product?.average_rating || '0.0';
    const timeAgo = nearest.product?.timeAgo || 'منذ يوم';
    
    const content = `
      <div style="direction: rtl; min-width: 280px; max-width: 320px; background: #F8F9FA; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1); font-family: Arial, sans-serif;">
        <!-- Badge -->
        <div style="background: linear-gradient(90deg, #00a859 0%, #15c472 100%); padding: 8px; text-align: center;">
          <span style="color: white; font-size: 14px; font-weight: bold;">✨ أقرب إعلان لك</span>
        </div>
        
        <!-- Product Image -->
        <div style="position: relative; width: 100%; height: 180px; overflow: hidden;">
          <img src="${nearest.image}" alt="${nearest.name}" style="width: 100%; height: 100%; object-fit: cover; display: block;" />
          <!-- Distance Badge -->
          <div style="position: absolute; top: 8px; left: 8px; background: rgba(21, 196, 114, 0.95); color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">
            📍 ${nearest.distance} كم
          </div>
        </div>
        
        <!-- Product Content -->
        <div style="padding: 16px; display: flex; flex-direction: column; gap: 8px;">
          <!-- Title and Rating -->
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
            <h3 style="margin: 0; font-size: 18px; font-weight: bold; color: #161616; flex: 1;">${nearest.name}</h3>
            <div style="display: flex; align-items: center; gap: 4px; flex-shrink: 0;">
              <span style="font-size: 14px; color: #fbbf24;">★</span>
              <span style="font-size: 14px; font-weight: 600; color: #6b7280;">${rating}</span>
            </div>
          </div>
          
          <!-- Price -->
          <div style="display: flex; align-items: center; gap: 4px;">
            <span style="font-size: 16px; font-weight: bold; color: #15c472;">${nearest.price}</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="#15c472">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.67v-1.93c-1.71-.36-3.16-1.46-3.27-3.4h1.96c.1 1.05.82 1.87 2.65 1.87 1.96 0 2.4-.98 2.4-1.59 0-.83-.44-1.61-2.67-2.14-2.48-.6-4.18-1.62-4.18-3.67 0-1.72 1.39-2.84 3.11-3.21V4h2.67v1.95c1.86.45 2.79 1.86 2.85 3.39H14.3c-.05-1.11-.64-1.87-2.22-1.87-1.5 0-2.4.68-2.4 1.64 0 .84.65 1.39 2.67 1.91s4.18 1.39 4.18 3.91c-.01 1.83-1.38 2.83-3.12 3.16z"/>
            </svg>
          </div>
          
          <!-- Location and Time -->
          <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
            <div style="display: flex; align-items: center; gap: 4px;">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#15c472" stroke-width="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              <span style="font-size: 14px; color: #161616; font-weight: 500;">${nearest.location || 'غير محدد'}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 4px;">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              <span style="font-size: 13px; color: #6b7280;">${timeAgo}</span>
            </div>
          </div>
          
          <!-- Owner -->
          <div style="display: flex; align-items: center; gap: 8px; margin-top: 8px; padding-top: 12px; border-top: 1px solid #e5e7eb;">
            <img src="${ownerAvatar}" alt="${ownerName}" style="width: 36px; height: 36px; border-radius: 50%; object-fit: cover; border: 2px solid #fff; box-shadow: 0 2px 4px rgba(0,0,0,0.1);" />
            <span style="font-size: 14px; color: #161616; font-weight: 500;">${ownerName}</span>
          </div>
          
          <!-- View Button -->
          <button 
            id="view-product-${nearest.id}" 
            style="background: linear-gradient(90deg, #00a859 0%, #15c472 100%); color: white; border: none; padding: 10px 16px; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: bold; width: 100%; margin-top: 8px; transition: all 0.2s; box-shadow: 0 2px 4px rgba(21, 196, 114, 0.2);"
          >
            عرض الإعلان
          </button>
        </div>
      </div>
    `;
    
    // Close all existing info windows
    infoWindows.value.forEach(iw => iw.close());
    infoWindows.value = [];
    
    const infoWindow = new maps.InfoWindow({
      content: content,
      maxWidth: 320,
    });
    
    infoWindow.open(map.value, userLocationMarker.value);
    infoWindows.value.push(infoWindow);
    
    // Handle "View Product" button click
    setTimeout(() => {
      const viewBtn = document.getElementById(`view-product-${nearest.id}`);
      if (viewBtn) {
        viewBtn.addEventListener('click', () => {
          emit('showNearestProduct', nearest.product);
          emit('update:modelValue', false);
        });
      }
    }, 100);
  }
};

const initializeMap = async () => {
  if (!mapContainer.value || map.value) return;
  
  // Load Google Maps only when the modal is opened
  const maps = await loadGoogleMaps();
  if (!maps) {
    console.error('Google Maps failed to load');
    return;
  }
  
  await nextTick();
  
  // Initialize Geocoder
  geocoder.value = new maps.Geocoder();
  
  // Initialize Google Maps
  map.value = new maps.Map(mapContainer.value, {
    center: { lat: defaultCenter.lat, lng: defaultCenter.lng },
    zoom: 12,
    zoomControl: true,
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: true,
  });

  // Add product markers to the map
  productPins.value.forEach((pin) => {
    const marker = new maps.Marker({
      position: { lat: pin.lat, lng: pin.lng },
      map: map.value,
      icon: createTealIcon(maps),
    });
    
    const ownerAvatar = pin.product?.owner?.avatar || pin.product?.user?.avatar || '';
    const ownerName = pin.product?.owner?.name || pin.product?.user?.name || 'مستخدم';
    const rating = pin.product?.rating || pin.product?.average_rating || '0.0';
    const timeAgo = pin.product?.timeAgo || 'منذ يوم';
    
    const content = `
      <div style="direction: rtl; min-width: 280px; max-width: 320px; background: #F8F9FA; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1); font-family: Arial, sans-serif;" id="popup-card-${pin.id}">
        <!-- Product Image -->
        <div style="position: relative; width: 100%; height: 180px; overflow: hidden;">
          <img src="${pin.image}" alt="${pin.name}" style="width: 100%; height: 100%; object-fit: cover; display: block;" />
        </div>
        
        <!-- Product Content -->
        <div style="padding: 16px; display: flex; flex-direction: column; gap: 8px;">
          <!-- Title and Rating -->
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
            <h3 style="margin: 0; font-size: 18px; font-weight: bold; color: #161616; flex: 1;">${pin.name}</h3>
            <div style="display: flex; align-items: center; gap: 4px; flex-shrink: 0;">
              <span style="font-size: 14px; color: #fbbf24;">★</span>
              <span style="font-size: 14px; font-weight: 600; color: #6b7280;">${rating}</span>
            </div>
          </div>
          
          <!-- Price -->
          <div style="display: flex; align-items: center; gap: 4px;">
            <span style="font-size: 16px; font-weight: bold; color: #15c472;">${pin.price}</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="#15c472">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.67v-1.93c-1.71-.36-3.16-1.46-3.27-3.4h1.96c.1 1.05.82 1.87 2.65 1.87 1.96 0 2.4-.98 2.4-1.59 0-.83-.44-1.61-2.67-2.14-2.48-.6-4.18-1.62-4.18-3.67 0-1.72 1.39-2.84 3.11-3.21V4h2.67v1.95c1.86.45 2.79 1.86 2.85 3.39H14.3c-.05-1.11-.64-1.87-2.22-1.87-1.5 0-2.4.68-2.4 1.64 0 .84.65 1.39 2.67 1.91s4.18 1.39 4.18 3.91c-.01 1.83-1.38 2.83-3.12 3.16z"/>
            </svg>
          </div>
          
          <!-- Location and Time -->
          <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
            <div style="display: flex; align-items: center; gap: 4px;">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#15c472" stroke-width="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              <span style="font-size: 14px; color: #161616; font-weight: 500;">${pin.location || 'غير محدد'}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 4px;">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              <span style="font-size: 13px; color: #6b7280;">${timeAgo}</span>
            </div>
          </div>
          
          <!-- Owner -->
          <div style="display: flex; align-items: center; gap: 8px; margin-top: 8px; padding-top: 12px; border-top: 1px solid #e5e7eb;">
            <img src="${ownerAvatar}" alt="${ownerName}" style="width: 36px; height: 36px; border-radius: 50%; object-fit: cover; border: 2px solid #fff; box-shadow: 0 2px 4px rgba(0,0,0,0.1);" />
            <span style="font-size: 14px; color: #161616; font-weight: 500;">${ownerName}</span>
          </div>
          
          <!-- View Button -->
          <button 
            id="view-product-btn-${pin.id}" 
            style="background: linear-gradient(90deg, #00a859 0%, #15c472 100%); color: white; border: none; padding: 10px 16px; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: bold; width: 100%; margin-top: 8px; transition: all 0.2s; box-shadow: 0 2px 4px rgba(21, 196, 114, 0.2);"
          >
            عرض الإعلان
          </button>
        </div>
      </div>
    `;
    
    const infoWindow = new maps.InfoWindow({
      content: content,
      maxWidth: 320,
    });
    
    marker.addListener('click', () => {
      // Close all other info windows
      infoWindows.value.forEach(iw => iw.close());
      infoWindow.open(map.value, marker);
      infoWindows.value = [infoWindow];
      
      // Handle button click
      setTimeout(() => {
        const viewBtn = document.getElementById(`view-product-btn-${pin.id}`);
        if (viewBtn) {
          viewBtn.addEventListener('click', () => {
            emit('showNearestProduct', pin.product);
            emit('update:modelValue', false);
          });
        }
      }, 100);
    });
    
    existingMarkers.value.push(marker);
  });

  // Try to get user's location automatically when map opens
  try {
    const location = await getUserLocation();
    userCurrentLocation.value = location;
    
    // Add user location marker
    userLocationMarker.value = new maps.Marker({
      position: { lat: location.lat, lng: location.lng },
      map: map.value,
      icon: createUserLocationIcon(maps),
    });
    
    // Add click event to user location marker
    userLocationMarker.value.addListener('click', () => {
      showNearestProductPopup(location, maps);
    });
    
    // Center map on user location
    map.value.setCenter({ lat: location.lat, lng: location.lng });
    map.value.setZoom(13);
    
  } catch (error) {
    // Map will stay centered on default location
    console.log('User location not available:', error.message);
  }

  // Add "Get My Location" button
  const locationButtonDiv = document.createElement('div');
  locationButtonDiv.style.cssText = 'position: absolute; top: 10px; right: 10px; z-index: 1000;';
  locationButtonDiv.innerHTML = `
    <button 
      id="get-location-btn" 
      style="background: white; border: none; cursor: pointer; padding: 8px; border-radius: 4px; box-shadow: 0 2px 4px rgba(0,0,0,0.2); width: 34px; height: 34px; display: flex; align-items: center; justify-content: center;"
      title="تحديث موقعي"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <circle cx="12" cy="12" r="3"></circle>
      </svg>
    </button>
  `;
  mapContainer.value.appendChild(locationButtonDiv);

  // Handle location button click (refresh location)
  if (process.client) {
    setTimeout(() => {
      const btn = document.getElementById('get-location-btn');
      if (btn) {
        btn.addEventListener('click', async () => {
          try {
            const location = await getUserLocation();
            userCurrentLocation.value = location;
            
            // Remove previous user location marker if exists
            if (userLocationMarker.value) {
              userLocationMarker.value.setMap(null);
            }
            
            // Add user location marker
            userLocationMarker.value = new maps.Marker({
              position: { lat: location.lat, lng: location.lng },
              map: map.value,
              icon: createUserLocationIcon(maps),
            });
            
            // Add click event to user location marker
            userLocationMarker.value.addListener('click', () => {
              showNearestProductPopup(location, maps);
            });
            
            // Center map on user location
            map.value.setCenter({ lat: location.lat, lng: location.lng });
            map.value.setZoom(14);
            
          } catch (error) {
            console.error('Error getting location:', error);
            alert('لم نتمكن من الحصول على موقعك. يرجى التأكد من تفعيل خدمة الموقع.');
          }
        });
      }
    }, 100);
  }

  // Handle map clicks
  map.value.addListener('click', async (e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    
    // Remove previous selected marker if exists
    if (selectedMarker.value) {
      selectedMarker.value.setMap(null);
    }
    
    // Add new marker at clicked location
    selectedMarker.value = new maps.Marker({
      position: { lat, lng },
      map: map.value,
      icon: createRedIcon(maps),
    });
    
    selectedLocation.value = {
      lat,
      lng,
      address: null, // Will be filled by geocoding
    };
    
    // Show location dialog immediately
    showLocationDialog.value = true;
    
    // Try to get address (reverse geocoding) using Google Geocoding API
    try {
      geocoder.value.geocode({ location: { lat, lng } }, (results, status) => {
        if (status === 'OK' && results[0] && selectedLocation.value) {
          selectedLocation.value.address = results[0].formatted_address;
        }
      });
    } catch (error) {
      console.error('Geocoding error:', error);
    }
  });
};

const selectExistingPin = async (pin) => {
  // Ensure Google Maps is loaded on-demand
  const maps = await loadGoogleMaps();
  if (!maps || !map.value) return;
  
  // Remove previous selected marker if exists
  if (selectedMarker.value) {
    selectedMarker.value.setMap(null);
  }
  
  // Add marker at selected pin location
  selectedMarker.value = new maps.Marker({
    position: { lat: pin.lat, lng: pin.lng },
    map: map.value,
    icon: createRedIcon(maps),
  });
  
  // Center map on selected pin
  map.value.setCenter({ lat: pin.lat, lng: pin.lng });
  
  selectedLocation.value = {
    lat: pin.lat,
    lng: pin.lng,
    address: pin.name,
  };
  
  showLocationDialog.value = true;
};

const destroyMap = () => {
  if (map.value) {
    // Clear all markers
    if (selectedMarker.value) {
      selectedMarker.value.setMap(null);
    }
    existingMarkers.value.forEach(marker => marker.setMap(null));
    if (userLocationMarker.value) {
      userLocationMarker.value.setMap(null);
    }
    
    // Close all info windows
    infoWindows.value.forEach(iw => iw.close());
    
    // Remove location button
    const locationBtn = document.getElementById('get-location-btn');
    if (locationBtn && locationBtn.parentElement) {
      locationBtn.parentElement.remove();
    }
    
    map.value = null;
    selectedMarker.value = null;
    existingMarkers.value = [];
    userLocationMarker.value = null;
    userCurrentLocation.value = null;
    infoWindows.value = [];
    geocoder.value = null;
  }
};

const confirmLocation = () => {
  if (selectedLocation.value) {
    emit("confirm", selectedLocation.value);
    emit("update:modelValue", false);
    // Reset selection
    selectedLocation.value = null;
    showLocationDialog.value = false;
    if (selectedMarker.value && map.value) {
      selectedMarker.value.setMap(null);
      selectedMarker.value = null;
    }
  }
};

const closeLocationDialog = () => {
  showLocationDialog.value = false;
  selectedLocation.value = null;
  if (selectedMarker.value && map.value) {
    selectedMarker.value.setMap(null);
    selectedMarker.value = null;
  }
};

watch(
  () => props.modelValue,
  async (isOpen) => {
    if (process.client && typeof document !== "undefined") {
      document.body.style.overflow = isOpen ? "hidden" : "";
    }
    
    if (isOpen) {
      // Initialize map when modal opens
      await nextTick();
      initializeMap();
      // Reset selection when modal opens
      selectedLocation.value = null;
      showLocationDialog.value = false;
    } else {
      // Destroy map when modal closes
      destroyMap();
    }
  },
  { immediate: true }
);

onUnmounted(() => {
  destroyMap();
});
</script>

<style>
/* Custom styles for Google Maps InfoWindow */
.gm-style .gm-style-iw-c {
  padding: 0 !important;
}

.gm-style .gm-style-iw-d {
  overflow: hidden !important;
}
</style>
