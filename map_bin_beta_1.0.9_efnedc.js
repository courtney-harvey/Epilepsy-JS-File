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
  //await breaks here may have to rebuild this in typescript
  //const {AdvancedMarkerElement} = await google.maps.importLibrary("marker")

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

  //ask for location, set the location
  // var originMarker = null;
  // function getLocation() {
  //   if (navigator.geolocation) {
  //     navigator.geolocation.getCurrentPosition(showPosition);
  //   } else {
  //     console.log("Geolocation is not supported by this browser.");
  //   }
  // }
  // getLocation()
  // function showPosition(position) {
  //   var lat = position.coords.latitude;
  //   var lng = position.coords.longitude;
  //   console.log(position)
  //   // map.setCenter(new google.maps.LatLng(lat, lng));
  //   originMarker =  new google.maps.marker.AdvancedMarkerElement({
  //       map: map,
  //       position: new google.maps.LatLng(lat, lng), //main efne headquarters
  //       title: 'Your location',
  //     });
  // }
  //may or may not be needed

  //import attended,headquarter and bin locations from api google sheet
  async function fetchBinsJSON() {
    const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets/18Szd9ISs1X_Sp7YhCqLEPPvlWxKOg2DZTCt_zXKn_6k/values/Bins/?alt=json&key=AIzaSyBEBqQPGilV8eSjBBhbrqoHVzcWy8n-o7M');
    // const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets/1id9uYz_JaBZBpOILocKcZjOvLC6T_ym_jjTQQrfHxL0/values/Bins/?alt=json&key=AIzaSyDrglWCKNHpXsjQ6iXOTWA_Bxu2AnUGfwo');
    // const response = await fetch('https://docs.google.com/spreadsheets/d/1id9uYz_JaBZBpOILocKcZjOvLC6T_ym_jjTQQrfHxL0/gviz/tq?tqx=out:json&tq&gid=0&key=AIzaSyDrglWCKNHpXsjQ6iXOTWA_Bxu2AnUGfwo');

    // const spreadsheetId ='18Szd9ISs1X_Sp7YhCqLEPPvlWxKOg2DZTCt_zXKn_6k';
    // const spreadsheetId ='1id9uYz_JaBZBpOILocKcZjOvLC6T_ym_jjTQQrfHxL0';
    // const apiKey='AIzaSyDrglWCKNHpXsjQ6iXOTWA_Bxu2AnUGfwo';
    // const response = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Bins/?key=${apiKey}`);

    //https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/gviz/tq?tqx=out:json&tq&gid={SHEET_ID}
    //cam created new console.google.com app with api key for google sheets AIzaSyDrglWCKNHpXsjQ6iXOTWA_Bxu2AnUGfwo for this bin
    const bins = await response.json();
    return bins;
  }

  //get all donation-bin s from google
  fetchBinsJSON().then(bins => {
    // console.log(bins); // fetched bins
    var binLocationValues = bins.values.slice(1);

    //loop over values
    var storeId_number = 1;

    //start foreach
    binLocationValues.forEach(function(bin) {
      // console.log(storeId_number)
      // this is for debugging becuase google distance matrix can only process 25 requests at once, ended up chunking it below
      //if needed for individual id's
      // if(storeId_number == 27){
      //   storeId_number++;
      //    return;
      // }//WIP//cam wip store limit for testing
      // if(storeId_number >= 25){ //there is a 25 distance limit, we chunked it below
      //    return;
      // }
      //we are also no longer using the google sheet store number as a unique id, and instead dynamically increasing their id
      //which is used on the click show popup as well


      //latlng
      // console.log(bin)
      // console.log(typeof (bin[5]));
      // if(bin[5] == ''){
      if(!isValidJSON(bin[5])){
        console.log(bin[1] + ' is not valid json location lat lng')
        return;
      }else{
        var latlng = JSON.parse(bin[5]);
        // console.log('move along')
      }



      //changing the markers on special instances from the google sheet
      //here we can actually use the google sheet
      // console.log(bin[1])
      let bin_category = 'bin';
      if(bin[7] == '' || bin[7] == null){
        console.log(bin[1] + ' type is null for bin-type');
      }else{
         bin_category=bin[7];
      }

      // old way before I updated the google sheet columns
      // //if foundation is in the name and address headquarter
      // if(bin[1].toLowerCase().includes("foundation") ){
      //   bin_category='headquarter';
      // }
      // //if attended is in the name and address - attended-bin
      // if(bin[1].toLowerCase().includes("attended") ){
      //   bin_category='attended-bin';
      // }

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
            "category": `${bin_category}`, //used for pin image
            "hours": "",
            "description": `${bin[1]} ${bin[2]}, ${bin[3]} ${bin[4]}`,
            "name": `${bin[1]}`, //store name, has name and steet address, sometimes they split at the comma below
            "phone": "",
            "storeid": storeId_number.toString().padStart(2,"0" ),
            "address":`${bin[1]}`, //same as name field  has name and street adress, but we use splits at the comma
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
      // console.log('pushing bin: ' + bin[1])
      // console.log(storeId_number.toString().padStart(2,"0" ))
    });
    //end foreach fetch from google sheet

    // console.log('locatoins')
    // console.log(locations)
    // console.log('adding locations to map with addGeoJson')
    map.data.addGeoJson(locations, {idPropertyName: 'storeid'});

    //marker icons use the category as url
    // Define the custom marker icons, using the store's "category".
    map.data.setStyle((feature) => {
      return { //attended-bin //headquarter //bin
        //host cdn.altosagency.com/efne/
        icon: {
          // url: `img/icon_${feature.getProperty('category')}.png`,
          // url: `https://cdn.altosagency.com/epilepsynewengland/img/icon_${feature.getProperty('category')}.png?1`,
          // url: 'https://cdn2.hubspot.net/hub/468009/file-2393860033-png/map-pins/pin-donation-site.png?1',
          // scaledSize: new google.maps.Size(64, 64),
          // LOAD THE PIN based on the img/pin-category.webp?1  the ?1 for cache busting if needed
          url: `https://cdn.altosagency.com/epilepsynewengland/img/pin-${feature.getProperty('category')}-1.0.0.webp`,
          scaledSize: new google.maps.Size(32, 38),
        },
      };
    });


    // const apiKey = 'AIzaSyBjf6EHeVH2oCsuz1Oxo34Znl3TU1iM-HI'; //not sure how this is working or how the sheet is setup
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

      const map_link = event.feature.getProperty('map_link'); //map direction link added to google sheet
      const bin_type = event.feature.getProperty('bin_type'); //type added to google sheet

      //items a bin accepts
      const bin_accepts = event.feature.getProperty('bin_accepts'); //what does the bin accept string with comma

      //ideally in a refactor the name / address split happens here, but too much to refactor right now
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
      }
        );
    });
    //end info window

    // Build and add the search bar
    const card = document.createElement('div');
    const titleBar = document.createElement('div');
    const title = document.createElement('div');
    const container = document.createElement('div');
    const input = document.createElement('input');
    const options = {
      // types: ['address'],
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
    // input.setAttribute('placeholder', 'Enter an address');
    input.setAttribute('placeholder', 'Enter your Zipcode');
    container.appendChild(input);
    card.appendChild(titleBar);
    card.appendChild(container);
    map.controls[google.maps.ControlPosition.TOP_RIGHT].push(card);

    // Make the search bar into a Places Autocomplete search bar and select
    // which detail fields should be returned about the place that
    // the user selects from the suggestions.
    const autocomplete = new google.maps.places.Autocomplete(input, options);

    autocomplete.setFields(
        ['address_components', 'geometry', 'name']);

    // Set the origin point when the user selects an address
    // const originMarker = new google.maps.Marker({map: map});
    // const originMarker =  new google.maps.marker.AdvancedMarkerElement({
    //   map: map,
    //   // position: {"lng":-71.2387687,"lat":42.5202598}, //main efne headquarters
    //   title: 'EFNE New England',
    // });

    // originMarker.setVisible(false);
    let originLocation = map.getCenter();

    //listen for the addressbar change
    autocomplete.addListener('place_changed', async () => {
      // console.log('address location set')
      // originMarker.setVisible(false);
      // originLocation = map.getCenter();
      const place = autocomplete.getPlace();
      // console.log('place picked')
      // console.log(place);

      if (!place.geometry) {
        // User entered the name of a Place that was not suggested and
        // pressed the Enter key, or the Place Details request failed.
        window.alert('No address available for input: \'' + place.name + '\'');
        return;
      }

      // Recenter the map to the selected address
      // this was no longer returning any data on lat lng
      // console.log(place.geometry.location.lat(), place.geometry.location.lng());
      // https://stackoverflow.com/questions/33093465/google-places-api-not-returning-geometry
      // originLocation = place.geometry.location;
      var originObject = {
        "lng":place.geometry.location.lng(),
        "lat":place.geometry.location.lat()
      }
      // console.log(originObject); //the selected address from google address bar input
      // originLocation = '{"lng":-71.2387687,"lat":42.5202598}';
      originLocation = originObject;

      map.setCenter(originLocation);
      map.setZoom(12);
      // console.log(place);
      // console.log('origin location')
      // console.log('originLocation');
      // console.log(originLocation);

      //reset the origin marker
      const originMarker =  new google.maps.marker.AdvancedMarkerElement({
        map: map,
        // position: {"lng":-71.2387687,"lat":42.5202598}, //main efne headquarters
        position: originLocation, //main efne headquarters on load but after address select this becomes the position
        // title: 'Your Address',
        title: 'Your Zip Code',
      });

      // originMarker.setPosition(originLocation);
      // originMarker.setVisible(true);

      // Use the selected address as the origin to calculate distances
      // to each of the store locations
      console.log('calculateDistances -- need to chunk this here')

      const rankedStores = await calculateDistances(map.data, originLocation);
      // console.log('map.data')
      // console.log(map.data);
      // console.log('show the stores list')
      showStoresList(map.data, rankedStores);

      return;
    });




  //calculate the distances and push to stores and destination arrays
  async function calculateDistances(data, origin) {
    // console.log(data)
    // console.log('location origin',origin)
    const stores = [];
    const destinations = [];

    // Build parallel arrays for the store IDs and destinations
    data.forEach((store) => {
      const storeNum = store.getProperty('storeid');
      const storeLoc = store.getGeometry().get();

      // const destinationObject = {
      //   storeid:storeNum,
      //   destinations:storeLoc;
      // }

      stores.push(storeNum);
      destinations.push(storeLoc);
    });

    // Retrieve the distances of each store from the origin
    // The returned list will be in the same order as the destinations list
    const service = new google.maps.DistanceMatrixService();

    //chunk the map data
    const getDistanceMatrix =
      (service, parameters, chunkIteration) => new Promise((resolve, reject) => {
        // console.log('chunkIteration')
        // console.log(typeof chunkIteration)
        // console.log(chunkIteration)
        // (service, exampleObject) => new Promise((resolve, reject) => {
        // console.log('here, parameters.destinations needs to be chunked')
        // console.log(parameters)
        //here the destinations dont have the store id and its causing issues, how
        //can we coorelate storeid to this array response
        // console.log(exampleObject)

        //set the distances array
        const distances = [];

        service.getDistanceMatrix(parameters, (response, status) => {
          // var theDistanceService =  service.getDistanceMatrix(chunkedObject, (response, status) => {
          // console.log(parameters)
          // console.log(status)

          if (status != google.maps.DistanceMatrixStatus.OK) {
            console.log('loading failed: distance matrix')
            // reject(response);
          } else {
            // const distances = [];
            const results = response.rows[0].elements;
            // console.log('results')
            // console.log(results)

            //because this is chunked... the j is causing dupe issues
            for (let j = 0; j < results.length; j++) {
              const element = results[j];
              const distanceText = element.distance.text;
              const distanceVal = element.distance.value;
              // console.log('storeid');
              // console.log( chunkIteration + j);

              const distanceObject = {
                storeid: stores[chunkIteration + j],
                distanceText: distanceText,
                distanceVal: distanceVal,
              };
              // console.log('pushing distanceObject')
              // console.log(distanceObject)
              distances.push(distanceObject);
            }
            resolve(distances);
          }

        });

      }); //end getDistanceMatrix


     var distnaceListReponseArray=[]
     const chunkSize = 20;

      for (let i = 0; i < destinations.length; i += chunkSize) {
        // console.log('for i')
        // console.log(i)

        const destinationChunk = destinations.slice(i, i + chunkSize);

        // console.log('destinationChunk')
        // console.log(destinationChunk)

        // console.log('the origin in the distance matrix')
        // console.log(origin)

        // var delayInMilliseconds = 1000; //1 second
        // setTimeout(function() { //timeout wont work inside an async func
        // console.log('set timeout')
        //
        //this request can only handle 25 destinations at a time
        var distancesListResponse = await getDistanceMatrix(service, {
          origins: [origin],
          destinations: destinationChunk,
          travelMode: 'DRIVING',
          // unitSystem: google.maps.UnitSystem.METRIC,
          unitSystem: google.maps.UnitSystem.IMPERIAL,
        },i);

        // console.log('distancesListResponse')
        // console.log(distancesListResponse)

        distnaceListReponseArray.push(distancesListResponse);
      // }, delayInMilliseconds);
      //
    }//end for loop

    // console.log('distnaceListReponseArray')
    // console.log(distnaceListReponseArray)

    //merge the list of responses
    let distanceListMerger = [];
    // Using array methods
    Object.entries(distnaceListReponseArray).forEach(([key, value]) => {
      // console.log('object loop response array')
      // console.log(`${key} ${value}`); // "a 5", "b 7", "c 9"
      // console.log(key);
      // console.log(value);
      // console.log('typeofvalue')
      // console.log(typeof value);
      // distanceListMerger ={distanceListMerger, ...value}
      // distanceListMerger.concat(value);
      Array.prototype.push.apply(distanceListMerger,value);
    });

    // console.log('distanceListMerger')
    // console.log(distanceListMerger)
    // console.log('sort the distances')
    distanceListMerger.sort((first, second) => {
      return first.distanceVal - second.distanceVal;
    });

    return distanceListMerger;

  } //end calc distances

  //show the storesList data(map.data) stores(distanceListMerger from distance matrix chunks)
  function showStoresList(data, stores) {
    // console.log('showstoreslist data')
    // console.log(data)
    // console.log('showstoreslist stores')
    // console.log(stores)

    if (stores.length == 0) {
      console.log('empty stores');
      return;
    }

    //create the sidbear panel
    // let panel = document.createElement('div');
    let panel = document.getElementById('panel');
    // If the panel already exists, use it. Else, create it and add to the page.
    if (document.getElementById('panel')) {
      panel = document.getElementById('panel');
      // If panel is already open, close it
      if (panel.classList.contains('open')) {
        panel.classList.remove('open');
      }
    } else {
      panel.setAttribute('id', 'panel');
      //here we should control where the panel goes and what its attached to, maybe a panel div that is on mobile vs desktop in webflow
      // const body = document.body;
      const body = document.getElementById('map')
      // const body = document.getElementById('map').parentNode

      body.insertBefore(panel, body.childNodes[0]);
    }

//     var click_link_element = document.getElementsByClassName('list-item_link')
//     const divs = document.querySelectorAll('.a');

//WIP on list-item_link class click listener vs all items click lisener below
// divs.forEach(el => el.addEventListener('click', event => {
//   console.log(event.target.getAttribute("data-el"));
// }));
// var list-item_links = document.getElementsByClassName("list-item_link");
// for (var i=0; i<item_links.length; i++) {
//     item_links[i].addEventListener("click", function(){
//       if(!event.target.getAttribute("storeid")) return;
//       // if (!target.matches('.list-item_link')|| !parent.matches(".list-item_link")) return;
//       // Don't follow the link
//       event.preventDefault();
//     });
// }

    //listen for panel click, to recenter on the map, also displays the content
    document.addEventListener('click', function (event) {
      // console.log('list-item clicked');
      // console.log(event.target)
      // If the clicked element doesn't have the right selector, bail
      // if (!event.target.matches('p.place')) return;
      // if (!event.target.matches('div.list-item')) return;
      // if (!event.target.matches('p.name')) return;
      // if (!event.target.matches('.list-item_link')) return;
      var target = event.target;
      var parent = target.parentElement;//parent of "target"
      // console.log(parent)
      // if(target.matches('.list-item_link') || parent.matches(".list-item_link") ){
      //   // console.log('follow the link')
      // }
      if(!event.target.getAttribute("storeid")) return;
      // if (!target.matches('.list-item_link')|| !parent.matches(".list-item_link")) return;

      // Don't follow the link
      event.preventDefault();

      // Log the clicked element in the console
      // console.log(event)
      // console.log(event.target);
      console.log(event.target.getAttribute("storeid"));

      //center on the place and open the window
      // console.log(typeof storesJson)
      const storesJson = locations;
      // console.log('storesjson')
      // console.log(storesJson);

      //loop over locations to create clickable references for map
      for (const [key, value] of Object.entries(storesJson.features)) {

          // console.log(key);
          // console.log(value);
          // console.log(storesJson.features[key].geometry.coordinates[0])
          // console.log(storesJson.features[key].geometry.coordinates[1])

          // console.log(storesJson.features[key].properties.storeid)
          // console.log(event.target.getAttribute("storeid"))
          // console.log(storesJson.features[key].properties.category)

          //if clicked, pop open a content window and focus
          if(storesJson.features[key].properties.storeid == event.target.getAttribute("storeid") ){
            map.panTo({lat:storesJson.features[key].geometry.coordinates[1], lng:storesJson.features[key].geometry.coordinates[0]});
            // infoWindow.setPosition({lat:storesJson.features[key].geometry.coordinates[1], lng:storesJson.features[key].geometry.coordinates[0]});

            const _category = storesJson.features[key].properties.category;
            const _name = storesJson.features[key].properties.name; //update this to split if exists
            const _description = storesJson.features[key].properties.description;
            const _hours = storesJson.features[key].properties.hours;
            const _phone = storesJson.features[key].properties.phone;
            //address related
            const _city = storesJson.features[key].properties.city;
            const _state= storesJson.features[key].properties.state;
            const _zipcode= storesJson.features[key].properties.zipcode;
            //extras
            const _map_link = storesJson.features[key].properties.map_link;
            const _bin_type = storesJson.features[key].properties.bin_type;

            const _bin_accepts = storesJson.features[key].properties.bin_accepts;
            // const _position = storesJson.features[key].feature.getGeometry().get();
            // const _content = `
            //   <h2>${_name}</h2><p>${_description}</p>
            //   <p><b>Open:</b> ${_hours}<br/><b>Phone:</b> ${_phone}</p>

            // `;
            //use the helper var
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

            // <p><a href="https://www.google.co.in/maps/place/" target="_blank"></a></p>
            //https://www.google.co.in/maps/place/224 Bog Rd+Concord+NH 03303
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

        // console.log('store')
        // console.log(store)
        // console.log(store.geometry.coordinates)

        // Add store details with text formatting
        const place_wrapper = document.createElement('div');
        // place_wrapper.classList.add('place_wrapper');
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
        // // split the description if it has a comma
        if (currentStore.getProperty('address').indexOf(',') > -1) {
          address_field_split = currentStore.getProperty('address').split(',') //name becomes an array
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
          // place_wrapper.appendChild(name);
          // place_wrapper.appendChild(address);
          // place_wrapper.appendChild(city_state_zip);

        }else{
          name.textContent = currentStore.getProperty('description');
          list_item_link.appendChild(name);
          place_wrapper.appendChild(list_item_link)

          // place_wrapper.appendChild(name);
        }

        //reference the current store with the map data
        // console.log(currentStore)
        // console.log(currentStore.getProperty('city'))

        const distanceText = document.createElement('p');
        distanceText.classList.add('locations_bin-finder-distance');
        distanceText.textContent = store.distanceText;
        distanceText.setAttribute('storeid', store.storeid);

        list_item_link.appendChild(distanceText);

        //place and build the wrapper
        panel.appendChild(place_wrapper);

      }); //end foreach

      // Open the panel
      panel.classList.add('open');

      //listen for panel close if we want and remove classList open

      return;
    }//end showstores list
  })
  .catch(err => {console.log(err)});


  //////////////////////
  // HELPER FUNCTIONS //
  //////////////////////
  //helper to create popup content for both sidebar clicks and map icon clicks
  function createContent(data){
      // console.log(data)
      var content_address_field_split = null;
      // // split the description if it has a comma
      if (data.name.indexOf(',') > -1) {
        content_address_field_split = data.name.split(',') //name becomes an array
      }else{
        console.log('content address field did not have a comma for content')
      }
      var content = '';

      if(content_address_field_split){
        // content += `<h2 class="popup-name">${data.name}</h2>`;
        content += `<p class="popup-name">${content_address_field_split[0]}</p>`;
        content += `<p class="popup-address">${content_address_field_split[1]}</p>`;
        content += `<p class="popup-city_state_zip">${data.city}, ${data.state} ${data.zipcode}</p>`;
      }else{
        content += `<p class="popup-name">${data.name}</p>`;
      }
      //maplink
      if(data.map_link != null || data.map_link != 'undefined'){
        content += `<p class="popup-map_link"><a href="${data.map_link}" target="_blank">Directions</a></p>`
      }
      if(data.bin_type != null || data.bin_type != 'undefined'){
        //WIP do logic here to display a pretty name,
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
        // content += `<p class="popup-bin_type">Type: ${titleCase(data.bin_type)}</p>`;
        content += `<p class="popup-bin_type">Type: ${nicename}</p>`;
      }
      if(data.bin_accepts != null || data.bin_accepts != 'undefined'){
        content += `<p class="popup-bin_accepts">Accepts: ${titleCase(data.bin_accepts)}</p>`;

      }
      //add hours or any other info here
    return content;
  }

  //helper for first letter title case
  function titleCase(string){
    return string[0].toUpperCase() + string.slice(1).toLowerCase();
  }
  // helper to test for json string in lat lng
  function isValidJSON(str) {
      try {
          JSON.parse(str);
          return true;
      } catch (e) {
          return false;
      }
  }

}
