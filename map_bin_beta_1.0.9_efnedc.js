function initMap() {

  const mapStyle = [{
    'featureType': 'administrative',
    'elementType': 'all',
    'stylers': [{
      'visibility': 'on',
    },
    {
      'lightness': 33,
    },
    ],
  },
  {
    'featureType': 'landscape',
    'elementType': 'all',
    'stylers': [{
      'color': '#f2e5d4',
    }],
  },
  {
    'featureType': 'poi.park',
    'elementType': 'geometry',
    'stylers': [{
      'color': '#c5dac6',
    }],
  },
  {
    'featureType': 'poi.park',
    'elementType': 'labels',
    'stylers': [{
      'visibility': 'on',
    },
    {
      'lightness': 20,
    },
    ],
  },
  {
    'featureType': 'road',
    'elementType': 'all',
    'stylers': [{
      'lightness': 20,
    }],
  },
  {
    'featureType': 'road.highway',
    'elementType': 'geometry',
    'stylers': [{
      'color': '#c5c6c6',
    }],
  },
  {
    'featureType': 'road.arterial',
    'elementType': 'geometry',
    'stylers': [{
      'color': '#e4d7c6',
    }],
  },
  {
    'featureType': 'road.local',
    'elementType': 'geometry',
    'stylers': [{
      'color': '#fbfaf7',
    }],
  },
  {
    'featureType': 'water',
    'elementType': 'all',
    'stylers': [{
      'visibility': 'on',
    },
    {
      'color': '#acbcc9',
    },
    ],
  },
  ];

  const {AdvancedMarkerElement} = google.maps.importLibrary("marker");

  // Create the map. (need a div id=map otherwise change it here)
  const map = new google.maps.Map(document.getElementById('map'), {
    zoom: 10,
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: false,
    center: {lat: 42.6500029, lng: -71.3160261},
    mapId: "map", // Map ID is required for advanced markers.
  });

  //primary location object
  var locations = {
    "type": "FeatureCollection",
    "features": [
    ]
  }

  //import attended,headquarter and bin locations from api google sheet
  async function fetchBinsJSON() {
    const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets/18Szd9ISs1X_Sp7YhCqLEPPvlWxKOg2DZTCt_zXKn_6k/values/Bins/?alt=json&key=AIzaSyB069MGlWg6e6XLtu-ZuOSlSs4jO3asfUA');
    const bins = await response.json();
    return bins;
  }

  //get all donation-bin s from google
  fetchBinsJSON().then(bins => {
    var binLocationValues = bins.values.slice(1);

    //loop over values
    var storeId_number = 1;

    //start foreach
    binLocationValues.forEach(function(bin) {
      //latlng
      if(!isValidJSON(bin[5])){
        console.log(bin[1] + ' is not valid json location lat lng')
        return;
      }else{
        var latlng = JSON.parse(bin[5]);
      }

      //changing the markers on special instances from the google sheet
      let bin_category = 'bin';
      if(bin[7] == '' || bin[7] == null){
        console.log(bin[1] + ' type is null for bin-type');
      }else{
         bin_category=bin[7];
      }

      //create a new bin object from sheet data
      var newBin =     {
        "geometry": {
            "type": "Point",
            "coordinates": [latlng.lng,
                latlng.lat ,
            ]
        },
        "type": "Feature",
        "properties": {
            "category": `${bin_category}`,
            "hours": "",
            "description": `${bin[1]} ${bin[2]}, ${bin[3]} ${bin[4]}`,
            "name": `${bin[1]}`,
            "phone": "",
            "storeid": storeId_number.toString().padStart(2,"0" ),
            "address":`${bin[1]}`,
            "city":`${bin[2]}`,
            "state":`${bin[3]}`,
            "zipcode":`${bin[4]}`,
            "position":`${bin[5]}`,
            "map_link":`${bin[6]}`,
            "bin_type":`${bin[7]}`,
            "bin_accepts":`${bin[8]}`,
        }
      };
      storeId_number ++;
      //push the new bin to the data json
      locations.features.push(newBin);
    });
    //end foreach fetch from google sheet

    map.data.addGeoJson(locations, {idPropertyName: 'storeid'});

    //marker icons use the category as url
    map.data.setStyle((feature) => {
      return {
        icon: {
          url: `https://cdn.altosagency.com/epilepsynewengland/img/pin-${feature.getProperty('category')}-1.0.0.webp`,
          scaledSize: new google.maps.Size(32, 38),
        },
      };
    });

    //create the popup for map pin clicks
    const infoWindow = new google.maps.InfoWindow();

    // Show the information for a store when its marker is clicked.
    map.data.addListener('click', (event) => {
      console.log('info window clicked')
      const category = event.feature.getProperty('category');
      const name = event.feature.getProperty('name');
      const description = event.feature.getProperty('description');
      const hours = event.feature.getProperty('hours');
      const phone = event.feature.getProperty('phone');
      const position = event.feature.getGeometry().get();

      //address related
      const city =  event.feature.getProperty('city');
      const state=  event.feature.getProperty('state');
      const zipcode =  event.feature.getProperty('zipcode');

      const map_link = event.feature.getProperty('map_link');
      const bin_type = event.feature.getProperty('bin_type');
      const bin_accepts = event.feature.getProperty('bin_accepts');

      var content = createContent(
        {
          name:name,
          description:description,
          phone:phone,
          hours:hours,
          city:city,
          state:state,
          zipcode:zipcode,
          map_link:map_link,
          bin_type:bin_type,
          bin_accepts:bin_accepts
        }
      );

      infoWindow.setContent(content);
      infoWindow.setPosition(position);
      infoWindow.setOptions({pixelOffset: new google.maps.Size(0, -30)});
      infoWindow.open({
        shouldFocus: false,
        map
      });
    });
    //end info window

    // Build and add the search bar
    const card = document.createElement('div');
    const titleBar = document.createElement('div');
    const title = document.createElement('div');
    const container = document.createElement('div');
    const input = document.createElement('input');
    const options = {
      types: ['postal_code'],
      componentRestrictions: {country: 'us'},
    };

    card.setAttribute('id', 'pac-card');
    title.setAttribute('id', 'title');
    title.textContent = 'Find the nearest donation bin';
    titleBar.appendChild(title);
    container.setAttribute('id', 'pac-container');
    input.setAttribute('id', 'pac-input');
    input.setAttribute('type', 'text');
    input.setAttribute('placeholder', 'Enter your Zipcode');
    container.appendChild(input);
    card.appendChild(titleBar);
    card.appendChild(container);
    map.controls[google.maps.ControlPosition.TOP_RIGHT].push(card);

    const autocomplete = new google.maps.places.Autocomplete(input, options);

    autocomplete.setFields(
        ['address_components', 'geometry', 'name']);

    let originLocation = map.getCenter();

    //listen for the addressbar change
    autocomplete.addListener('place_changed', async () => {
      const place = autocomplete.getPlace();

      if (!place.geometry) {
        window.alert('No address available for input: \'' + place.name + '\'');
        return;
      }

      var originObject = {
        "lng":place.geometry.location.lng(),
        "lat":place.geometry.location.lat()
      }
      originLocation = originObject;

      map.setCenter(originLocation);
      map.setZoom(12);

      //reset the origin marker
      const originMarker =  new google.maps.marker.AdvancedMarkerElement({
        map: map,
        position: originLocation,
        title: 'Your Zip Code',
      });

      console.log('calculateDistances -- need to chunk this here')

      const rankedStores = await calculateDistances(map.data, originLocation);
      showStoresList(map.data, rankedStores);

      return;
    });




  //calculate the distances and push to stores and destination arrays
  async function calculateDistances(data, origin) {
    const stores = [];
    const destinations = [];

    // Build parallel arrays for the store IDs and destinations
    data.forEach((store) => {
      const storeNum = store.getProperty('storeid');
      const storeLoc = store.getGeometry().get();

      stores.push(storeNum);
      destinations.push(storeLoc);
    });

    // Retrieve the distances of each store from the origin
    const service = new google.maps.DistanceMatrixService();

    //chunk the map data
    const getDistanceMatrix =
      (service, parameters, chunkIteration) => new Promise((resolve, reject) => {
        const distances = [];

        service.getDistanceMatrix(parameters, (response, status) => {
          if (status != google.maps.DistanceMatrixStatus.OK) {
            console.log('loading failed: distance matrix')
          } else {
            const results = response.rows[0].elements;

            for (let j = 0; j < results.length; j++) {
              const element = results[j];
              const distanceText = element.distance.text;
              const distanceVal = element.distance.value;

              const distanceObject = {
                storeid: stores[chunkIteration + j],
                distanceText: distanceText,
                distanceVal: distanceVal,
              };
              distances.push(distanceObject);
            }
            resolve(distances);
          }

        });

      }); //end getDistanceMatrix


     var distnaceListReponseArray=[]
     const chunkSize = 20;

      for (let i = 0; i < destinations.length; i += chunkSize) {
        const destinationChunk = destinations.slice(i, i + chunkSize);

        var distancesListResponse = await getDistanceMatrix(service, {
          origins: [origin],
          destinations: destinationChunk,
          travelMode: 'DRIVING',
          unitSystem: google.maps.UnitSystem.IMPERIAL,
        },i);

        distnaceListReponseArray.push(distancesListResponse);
    }//end for loop

    //merge the list of responses
    let distanceListMerger = [];
    Object.entries(distnaceListReponseArray).forEach(([key, value]) => {
      Array.prototype.push.apply(distanceListMerger,value);
    });

    distanceListMerger.sort((first, second) => {
      return first.distanceVal - second.distanceVal;
    });

    return distanceListMerger;

  } //end calc distances

  //show the storesList data(map.data) stores(distanceListMerger from distance matrix chunks)
  function showStoresList(data, stores) {
    if (stores.length == 0) {
      console.log('empty stores');
      return;
    }

    //create the sidbear panel
    let panel = document.getElementById('panel');
    if (document.getElementById('panel')) {
      panel = document.getElementById('panel');
      if (panel.classList.contains('open')) {
        panel.classList.remove('open');
      }
    } else {
      panel.setAttribute('id', 'panel');
      const body = document.getElementById('map')
      body.insertBefore(panel, body.childNodes[0]);
    }

    //listen for panel click, to recenter on the map, also displays the content
    document.addEventListener('click', function (event) {
      var target = event.target;
      var parent = target.parentElement;
      if(!event.target.getAttribute("storeid")) return;

      event.preventDefault();

      console.log(event.target.getAttribute("storeid"));

      const storesJson = locations;

      //loop over locations to create clickable references for map
      for (const [key, value] of Object.entries(storesJson.features)) {
          if(storesJson.features[key].properties.storeid == event.target.getAttribute("storeid") ){
            map.panTo({lat:storesJson.features[key].geometry.coordinates[1], lng:storesJson.features[key].geometry.coordinates[0]});

            const _category = storesJson.features[key].properties.category;
            const _name = storesJson.features[key].properties.name;
            const _description = storesJson.features[key].properties.description;
            const _hours = storesJson.features[key].properties.hours;
            const _phone = storesJson.features[key].properties.phone;
            const _city = storesJson.features[key].properties.city;
            const _state= storesJson.features[key].properties.state;
            const _zipcode= storesJson.features[key].properties.zipcode;
            const _map_link = storesJson.features[key].properties.map_link;
            const _bin_type = storesJson.features[key].properties.bin_type;
            const _bin_accepts = storesJson.features[key].properties.bin_accepts;

            var content = createContent(
              {
                name:_name,
                description:_description,
                phone:_phone,
                hours:_hours,
                city:_city,
                state:_state,
                zipcode:_zipcode,
                map_link:_map_link,
                bin_type:_bin_type,
                bin_accepts:_bin_accepts,
              });

            infoWindow.setContent(content);
            infoWindow.setPosition({lat:storesJson.features[key].geometry.coordinates[1], lng:storesJson.features[key].geometry.coordinates[0]});
            infoWindow.setOptions({pixelOffset: new google.maps.Size(0, -30)});
            infoWindow.open(map);
          }
        }
      }, false);

      // Clear the previous details
      while (panel.lastChild) {
        panel.removeChild(panel.lastChild);
      }

      //loop over stores to show listings
      stores.forEach((store) => {
        const place_wrapper = document.createElement('div');
        place_wrapper.classList.add('locations_bin-finder-item');
        place_wrapper.setAttribute('storeid', store.storeid);

        const list_item_link = document.createElement('div');
        list_item_link.classList.add('locations_bin-finder-link');
        list_item_link.setAttribute('storeid', store.storeid);

        const name = document.createElement('p');
        const address = document.createElement('p');
        name.classList.add('locations_bin-finder-name');
        address.classList.add('locations_bin-finder-address');
        name.setAttribute('storeid', store.storeid);

        const currentStore = data.getFeatureById(store.storeid);

        var address_field_split = null;
        if (currentStore.getProperty('address').indexOf(',') > -1) {
          address_field_split = currentStore.getProperty('address').split(',')
        }else{
          console.log('address field did not have a comma')
        }

        if(address_field_split){
          name.textContent = address_field_split[0];
          address.textContent = address_field_split[1];
          address.setAttribute('storeid', store.storeid);

          const city_state_zip = document.createElement('p');
          city_state_zip.classList.add('locations_bin-finder-city');
          city_state_zip.textContent = `${currentStore.getProperty('city')}, ${currentStore.getProperty('state')} ${currentStore.getProperty('zipcode')} `;
          city_state_zip.setAttribute('storeid', store.storeid);

          list_item_link.appendChild(name);
          list_item_link.appendChild(address);
          list_item_link.appendChild(city_state_zip);

          place_wrapper.appendChild(list_item_link)

        }else{
          name.textContent = currentStore.getProperty('description');
          list_item_link.appendChild(name);
          place_wrapper.appendChild(list_item_link)
        }

        const distanceText = document.createElement('p');
        distanceText.classList.add('locations_bin-finder-distance');
        distanceText.textContent = store.distanceText;
        distanceText.setAttribute('storeid', store.storeid);

        list_item_link.appendChild(distanceText);

        panel.appendChild(place_wrapper);

      }); //end foreach

      // Open the panel
      panel.classList.add('open');

      return;
    }//end showstores list
  })
  .catch(err => {console.log(err)});


  //////////////////////
  // HELPER FUNCTIONS //
  //////////////////////
  function createContent(data){
      var content_address_field_split = null;
      if (data.name.indexOf(',') > -1) {
        content_address_field_split = data.name.split(',')
      }else{
        console.log('content address field did not have a comma for content')
      }
      var content = '';

      if(content_address_field_split){
        content += `<p class="popup-name">${content_address_field_split[0]}</p>`;
        content += `<p class="popup-address">${content_address_field_split[1]}</p>`;
        content += `<p class="popup-city_state_zip">${data.city}, ${data.state} ${data.zipcode}</p>`;
      }else{
        content += `<p class="popup-name">${data.name}</p>`;
      }
      if(data.map_link != null || data.map_link != 'undefined'){
        content += `<p class="popup-map_link"><a href="${data.map_link}" target="_blank">Directions</a></p>`
      }
      if(data.bin_type != null || data.bin_type != 'undefined'){
        var nicename;
        switch(data.bin_type) {
          case 'attended-bin':
            nicename = 'Attended Donation Site';
            break;
          case 'headquarter':
            nicename = 'Headquarters';
            break;
          default:
            nicename = 'Donation Bin';
        }
        content += `<p class="popup-bin_type">Type: ${nicename}</p>`;
      }
      if(data.bin_accepts != null || data.bin_accepts != 'undefined'){
        content += `<p class="popup-bin_accepts">Accepts: ${titleCase(data.bin_accepts)}</p>`;
      }
    return content;
  }

  function titleCase(string){
    return string[0].toUpperCase() + string.slice(1).toLowerCase();
  }

  function isValidJSON(str) {
      try {
          JSON.parse(str);
          return true;
      } catch (e) {
          return false;
      }
  }

}
