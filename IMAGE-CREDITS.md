# Источники фотографий

Клиент хранит для каждого объекта прямой URL и ожидаемый локальный путь. При ошибке онлайн-загрузки браузер пробует файл из `./images/`. Список локальных имён ниже — схема для комплекта фотографий.

| Объект | Локальный файл | Прямая ссылка | Страница источника |
|---|---|---|---|
| Видеокарта | gpu.jpg | https://upload.wikimedia.org/wikipedia/commons/7/7a/Graphic_card.jpg | https://commons.wikimedia.org/wiki/File:Graphic_card.jpg |
| CPU / чип | chip.jpg | https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bd/Cpu_1.jpg/960px-Cpu_1.jpg | https://commons.wikimedia.org/wiki/File:Cpu_1.jpg |
| Кулер / радиатор | fan.jpg | https://upload.wikimedia.org/wikipedia/commons/e/ef/Computer_heatsink_and_fan.jpg | https://commons.wikimedia.org/wiki/File:Computer_heatsink_and_fan.jpg |
| Блок питания | psu.jpg | https://upload.wikimedia.org/wikipedia/commons/8/86/Power_Supply_ATX-450PNF.jpg | https://commons.wikimedia.org/wiki/File:Power_Supply_ATX-450PNF.jpg |
| Автомат защиты | breaker.jpg | https://upload.wikimedia.org/wikipedia/commons/2/2a/Circuit_Breaker.jpg | https://commons.wikimedia.org/wiki/File:Circuit_Breaker.jpg |
| Серверная стойка | server-rack.jpg | https://upload.wikimedia.org/wikipedia/commons/1/1e/Computer_server_rack.jpg | https://commons.wikimedia.org/wiki/File:Computer_server_rack.jpg |
| Орбитальный спутник | space-node.jpg | https://upload.wikimedia.org/wikipedia/commons/9/9a/Echo_-_A_Passive_Communications_Satellite_-_GPN-2002-000122.jpg | https://commons.wikimedia.org/wiki/File:Echo_-_A_Passive_Communications_Satellite_-_GPN-2002-000122.jpg |
| Монитор в ожидании | monitor-idle.jpg | https://images.unsplash.com/photo-1591439657848-9f4b9ce436b9?auto=format&fit=crop&w=1200&q=80 | https://unsplash.com/photos/black-flat-screen-computer-monitor-wvJuYrM5iuw |
| Экран обучения | monitor-training.jpg | https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80 | https://unsplash.com/ |
| Коробка закрытая | box-closed.jpg | https://images.unsplash.com/photo-1617909518542-c07286e21027?auto=format&fit=crop&w=1000&q=80 | https://unsplash.com/photos/brown-and-black-cardboard-box-VjCZ0HItkyo |
| Коробка открытая | box-open.jpg | https://images.unsplash.com/photo-1646922876417-eeba650858eb?auto=format&fit=crop&w=1000&q=80 | https://unsplash.com/photos/boxes-are-stacked-on-a-table-in-front-of-a-picture |
| Экран аварии | monitor-trip.jpg | https://upload.wikimedia.org/wikipedia/commons/2/2a/Circuit_Breaker.jpg | https://commons.wikimedia.org/wiki/File:Circuit_Breaker.jpg |
| Экран перегрева | monitor-overheat.jpg | https://upload.wikimedia.org/wikipedia/commons/e/ef/Computer_heatsink_and_fan.jpg | https://commons.wikimedia.org/wiki/File:Computer_heatsink_and_fan.jpg |

Wikimedia Commons: проверьте точную лицензию и атрибуцию на странице каждого файла. Unsplash: Unsplash License. Часть фотографий используется повторно для соответствующих состояний интерфейса.

**Важно:** ссылки и пути уже прописаны в клиенте, но локальные копии JPG ещё не добавлены в репозиторий. Пока локальный режим фотографий будет показывать аккуратный fallback до помещения файлов в `./images/`.
