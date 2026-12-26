# Фотографии и локальные копии

Клиент использует обычные `<img>` с `loading="lazy"` и `referrerpolicy="no-referrer"`. Для каждого объекта есть онлайн-ссылка, локальный путь, alt-текст и страница-источник. При ошибке онлайн-загрузки клиент пробует локальную копию.

| Ключ | Что изображено | Локальный файл | Прямая ссылка | Страница источника |
|---|---|---|---|---|
| `gpu` | Видеокарта | `gpu.jpg` | https://upload.wikimedia.org/wikipedia/commons/7/7a/Graphic_card.jpg | https://commons.wikimedia.org/wiki/File:Graphic_card.jpg |
| `chip` | Процессор | `chip.jpg` | https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bd/Cpu_1.jpg/960px-Cpu_1.jpg | https://commons.wikimedia.org/wiki/File:Cpu_1.jpg |
| `fan` | Кулер и радиатор | `fan.jpg` | https://upload.wikimedia.org/wikipedia/commons/e/ef/Computer_heatsink_and_fan.jpg | https://commons.wikimedia.org/wiki/File:Computer_heatsink_and_fan.jpg |
| `psu` | Блок питания | `psu.jpg` | https://upload.wikimedia.org/wikipedia/commons/8/86/Power_Supply_ATX-450PNF.jpg | https://commons.wikimedia.org/wiki/File:Power_Supply_ATX-450PNF.jpg |
| `breaker` | Автомат защиты | `breaker.jpg` | https://upload.wikimedia.org/wikipedia/commons/2/2a/Circuit_Breaker.jpg | https://commons.wikimedia.org/wiki/File:Circuit_Breaker.jpg |
| `serverRack` | Серверная стойка | `server-rack.jpg` | https://upload.wikimedia.org/wikipedia/commons/1/1e/Computer_server_rack.jpg | https://commons.wikimedia.org/wiki/File:Computer_server_rack.jpg |
| `spaceNode` | Спутник | `space-node.jpg` | https://upload.wikimedia.org/wikipedia/commons/9/9a/Echo_-_A_Passive_Communications_Satellite_-_GPN-2002-000122.jpg | https://commons.wikimedia.org/wiki/File:Echo_-_A_Passive_Communications_Satellite_-_GPN-2002-000122.jpg |
| `monitorIdle` | Монитор в ожидании | `monitor-idle.jpg` | https://images.unsplash.com/photo-1591439657848-9f4b9ce436b9?auto=format&fit=crop&w=1200&q=80 | https://unsplash.com/ |
| `monitorTraining` | Электроника / обучение | `monitor-training.jpg` | https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80 | https://unsplash.com/ |
| `monitorTrip` | Автомат после аварии | `monitor-trip.jpg` | https://upload.wikimedia.org/wikipedia/commons/2/2a/Circuit_Breaker.jpg | https://commons.wikimedia.org/wiki/File:Circuit_Breaker.jpg |
| `monitorOverheat` | Радиатор / перегрев | `monitor-overheat.jpg` | https://upload.wikimedia.org/wikipedia/commons/e/ef/Computer_heatsink_and_fan.jpg | https://commons.wikimedia.org/wiki/File:Computer_heatsink_and_fan.jpg |
| `boxClosed` | Закрытая коробка | `box-closed.jpg` | https://images.unsplash.com/photo-1617909518542-c07286e21027?auto=format&fit=crop&w=1000&q=80 | https://unsplash.com/ |
| `boxOpen` | Распаковка | `box-open.jpg` | https://images.unsplash.com/photo-1646922876417-eeba650858eb?auto=format&fit=crop&w=1000&q=80 | https://unsplash.com/ |

## Важное состояние

Ссылки и локальные имена подключены в каталоге клиента. **Локальные JPG/WEBP-файлы пока не загружены в репозиторий.** Поэтому режим «Фото: Локальная папка» начнёт работать после добавления файлов с указанными именами в эту папку. До этого клиент покажет fallback, а не битую иконку.

Перед коммерческим использованием проверь точную лицензию и условия атрибуции каждого файла на странице источника. Наличие URL само по себе не означает, что файл уже скачан или лицензия проверена.
