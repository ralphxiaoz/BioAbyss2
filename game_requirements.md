This is a game about evolution. Game runs in browser.

There are 3 creatures in this universe (will add more in the future). They are: spark, worm, dart. They rank from low to high. Higher-ranked creatures can hunt lower-ranked ones.

There's food floating in this universe, consuming food can grant points. Once creature gained enough points, it can multiply in number and becomes a swarm, or evolve into next rank.

# Game entities

## Creatures
### Spark
- Points to multiply: 2
- Swarm number to evolve: 10
- Base speed: 10 units
- Special ability: blink, emits strong light for 3 seconds and hunter will lose sight within certain radius
- Ability cool down: 5 seconds
- Shape/movement: small round creature that swims.

### Worm
- Points to multiply: 3
- Swarm number to evolve: 5
- Base speed: 7 units
- Special ability: speed boost, can travel at 2x speed for 3 seconds
- Ability cool down: 10 seconds
- Shape/movement: snake like creature that slithers.

### Dart
- Points to multiply: 2
- Swarm number to evolve: 10
- Base speed: 5 units
- Special ability: dash, can charge forward 20 units, and consume all food and prey in the path
- Ability cool down: 10 seconds
- Shape/movement: pointy rod that moves by expanding and shrinking the width of body

### More creatures will be added in the future!
- Future creature will have more complex hitboxes, and hitbox may change in real time. For example, a mouth that opens and closes will change the size of hitbox. So hitbox implementation should be flexible.

## Food
- Small dots with various sizes floating in the universe
- Moves slowly within a small radius, kinda like dust floating in the air
- Each food represent 1 point
- Food will reappear randomly in the universe once consumed by creatures.

# Game design specifics
## Visual direction
- Use HTML 5 vector to draw creatures. Creatures have a surreal feeling. Use a combination of geometry shapes to assemble creatures. Creatures glow gently with breathing light. Higher-rank creature have more complexity.
- When new member is spawned in the swarm, create a small blink effect that highlights the new member.
- All creatures move gracefully and elegantly.
- All creature have a clear head and rear.

## Game modes
- User can choose which mode to play at the landing page.
- Observe mode: all creatures are AI controlled. The player only observes evolution of the universe.
- Play mode: player controls a creature and tries to move up the rank.

## Game mechanics
- Each creature has unique hitbox around the head area.
- Lower-rank creature is killed instantly once hitbox is touched by higher-rank creature's hitbox.
- In evolution, the lower-ranked creature will evolve into **1** higher-ranked creature.
- Once lower-ranked creature is killed, it becomes a pile of food. Total points of that pile of food is the total points consumed by the creature. The pile of food will gradually disappear if not consumed quickly enough. This doesn't count towards the total food amount in the universe.
- If one member of the swarm is devoured by higher-ranked creature, the swarm will need to grow that lost member back by consuming more food/lower-ranked creatures in order to evolve to next rank.
- Once a swarm is formed, all members in that swarm will move together. The swarm is considered as a single entity. In play mode, the player will control the entire swarm.

## User control
- In play mode, the player creature follows player's cursor.
- Ability is triggered by left-click of cursor

## Camera
- In either play or observe mode, the camera would follow user cursor.

## HUD
- Show progress bar of how many points to next new swarm member or evolution
- Ability cooldown is represented as a dwindling ring around the cursor

## YAML file
- There's a config.yaml file that controls variables in the game. The main purpose is for testing. This file should control: 
	- starting number, points to multiply, swarm number to evolve, base speed, ability cool down of each creature
	- food amount/density in the universe
	- size of the universe
	- starting rank of the player creature (only for play mode)
	- disappearing time of the pile of food left from killed creature
