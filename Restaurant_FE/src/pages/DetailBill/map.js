import React, { memo, useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
// Cấu hình Mapbox
mapboxgl.accessToken = 'pk.eyJ1IjoibXlob2FuZzEyMyIsImEiOiJjbTFlZzF2d2cydWR0MmtvajFwYnB5OW42In0.-CeNZom6cnNBEsAWVumPuQ'

const MapComponent = ({ Destination }) => {
    const mapContainer = useRef(null);
    const mapRef = useRef();
    const markerRef = useRef();
    const timeout = useRef();
    const imgRef = useRef();
    // const start = [105.8544, 21.0285]; // Tọa độ Hà Nội (Hồ Hoàn Kiếm)
    const start = [105.85264824407503, 21.029856239935416];  // Tọa độ Hà Nội (Hồ Hoàn Kiếm)

    // Các hàm helper
    function calculateDirection(latA, lonA, latB, lonB) {
        const deltaY = latB - latA;
        const deltaX = lonB - lonA;
        if (deltaY > 0 && deltaX === 0) {
            imgRef.current.style.transform = 'scale(1,-1) rotate(45deg)'
        } else if (deltaY < 0 && deltaX === 0) {
            imgRef.current.style.transform = 'scale(1,1) rotate(45deg)'
        } else if (deltaX > 0 && deltaY === 0) {
            imgRef.current.style.transform = 'scale(1,1) rotate(320deg)'
        } else if (deltaX < 0 && deltaY === 0) {
            imgRef.current.style.transform = 'scale(1,-1) rotate(170deg)'
        } else if (deltaY > 0 && deltaX > 0) {
            imgRef.current.style.transform = 'scale(-1,-1) rotate(95deg)'
        } else if (deltaY > 0 && deltaX < 0) {
            imgRef.current.style.transform = 'scale(1,-1) rotate(120deg)'
        } else if (deltaY < 0 && deltaX > 0) {
            imgRef.current.style.transform = ''
        } else if (deltaY < 0 && deltaX < 0) {
            imgRef.current.style.transform = 'scale(1,-1) rotate(180deg)'
        } else {
            return 'Không xác định';
        }
    }

    const moveMarker = (startLng, startLat, endLng, endLat, duration) => {
        const startTime = performance.now();
        const animateMarker = (timestamp) => {
            const elapsed = timestamp - startTime;
            const progress = Math.min(elapsed / duration, 1); // Tính toán tiến độ
            // Tính toán vị trí mới
            const lng = startLng + (endLng - startLng) * progress;
            const lat = startLat + (endLat - startLat) * progress;
            calculateDirection(startLat, startLng, endLat, endLng)
            markerRef.current.setLngLat([lng, lat]);
            // Nếu chưa hoàn thành, tiếp tục
            if (progress < 1) {
                requestAnimationFrame(animateMarker);
            }
        };

        requestAnimationFrame(animateMarker); // Bắt đầu hoạt ảnh
    };

    async function getRoute(end) {
        if (!end || !Array.isArray(end) || end.length < 2) {
            console.error('Invalid end coordinates');
            return;
        }

        try {
            const query = await fetch(
                `https://api.mapbox.com/directions/v5/mapbox/driving/${start[0]},${start[1]};${end[1]},${end[0]}?steps=true&geometries=geojson&access_token=${mapboxgl.accessToken}`,
                { method: 'GET' }
            );
            const json = await query.json();

            if (!json.routes || json.routes.length === 0) {
                console.error('No route found');
                return;
            }

            const data = json.routes[0];
            const route = data.geometry.coordinates;

            if (!route || route.length < 2) {
                console.error('Invalid route data');
                return;
            }

            let step = 0;
            clearInterval(timeout.current); // Clear any existing interval

            timeout.current = setInterval(() => {
                if (step === route.length - 1) {
                    clearInterval(timeout.current);
                }
                else {
                    moveMarker(route[step][0], route[step][1], route[step + 1][0], route[step + 1][1], 2000);
                    step += 1;
                }
            }, 5000);

            const geojson = {
                type: 'Feature',
                properties: {},
                geometry: {
                    type: 'LineString',
                    coordinates: route
                }
            };

            if (mapRef.current.getSource('route')) {
                mapRef.current.getSource('route').setData(geojson);
            }
            else {
                mapRef.current.addLayer({
                    id: 'route',
                    type: 'line',
                    source: {
                        type: 'geojson',
                        data: geojson
                    },
                    layout: {
                        'line-join': 'round',
                        'line-cap': 'round'
                    },
                    paint: {
                        'line-color': '#52e5e7',
                        'line-width': 5,
                        'line-opacity': 1
                    }
                });
            }
        } catch (error) {
            console.error('Error getting route:', error);
            clearInterval(timeout.current);
        }
    }

    useEffect(() => {
        if (!Destination) {
            return;
        }

        // Khởi tạo bản đồ
        const initializeMap = () => {
            const mapInstance = new mapboxgl.Map({
                container: mapContainer.current,
                style: 'mapbox://styles/mapbox/streets-v11',
                center: [105.8544, 21.0285], // Trung tâm bản đồ ở Hà Nội
                // center: [20.981011730887314, 105.7963035973836], // Trung tâm bản đồ ở Hà Nội
                zoom: 13, // Tăng mức zoom để thấy rõ hơn
            });
            mapRef.current = mapInstance;

            mapInstance.on('load', () => {
                const end = {
                    type: 'FeatureCollection',
                    features: [
                        {
                            type: 'Feature',
                            properties: {},
                            geometry: {
                                type: 'Point',
                                coordinates: Destination
                            }
                        }
                    ]
                };
                if (mapInstance.getLayer('end')) {
                    mapInstance.getSource('end').setData(end);
                } else {
                    mapInstance.addLayer({
                        id: 'end',
                        type: 'circle',
                        source: {
                            type: 'geojson',
                            data: {
                                type: 'FeatureCollection',
                                features: [
                                    {
                                        type: 'Feature',
                                        properties: {},
                                        geometry: {
                                            type: 'Point',
                                            coordinates: Destination
                                        }
                                    }
                                ]
                            }
                        },
                        paint: {
                            'circle-radius': 7,
                            'circle-color': '#990000'
                        }
                    });
                }
                getRoute(Destination);

                // Tạo phần tử DOM cho marker
                const markerElement = document.createElement('div')
                markerElement.style.width = '2.5vw'
                markerElement.style.height = '2.5vw'
                markerElement.style.position = 'relative'// Để có thể thêm vị trí cho hình ảnh
                // Tạo phần tử img
                imgRef.current = document.createElement('img')
                imgRef.current.src = 'http://localhost:8080/api/v12/header/reparto-removebg-preview.png'
                imgRef.current.style.width = '100%'
                imgRef.current.style.height = '100%'
                imgRef.current.style.transform = ''
                imgRef.current.style.transition = 'transform .5s ease-in-out'
                markerElement.appendChild(imgRef.current) // Thêm hình ảnh vào marker
                //   // Tạo marker với phần tử DOM
                markerRef.current = new mapboxgl.Marker(markerElement)
                    .setLngLat([105.8544, 21.0285])
                    .addTo(mapInstance)
            });
        }

        initializeMap();

        return () => {
            clearInterval(timeout.current);
            mapRef.current && mapRef.current.remove();
        }
    }, [Destination]);

    if (!Destination) {
        return <div>Loading map...</div>;
    }

    return <div ref={mapContainer} style={{ height: '100%' }} />;
};

export default memo(MapComponent);