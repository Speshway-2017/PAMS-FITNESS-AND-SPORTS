const fs = require('fs');

const filePath = 'server/src/controllers/adminController.js';
let content = fs.readFileSync(filePath, 'utf8');

const oldBlock = `    const filterCat = (req.query.category || req.query.discipline || '').toLowerCase();
    if (filterCat === 'sports') {
      const sportsFilter = {
        $or: [
          { category: 'sports' },
          {
            $and: [
              { category: { $ne: 'fitness' } },
              {
                $or: [
                  { activity: { $regex: 'cricket|football|badminton|tennis|basketball|pickleball|turf|court|swimming|table tennis', $options: 'i' } },
                  { facilityCourt: { $regex: 'cricket|football|badminton|tennis|basketball|pickleball|turf|court|swimming|table tennis', $options: 'i' } },
                  { bookingId: { $regex: '^BKG-SP-', $options: 'i' } }
                ]
              },
              { activity: { $not: { $regex: '1-on-1|coaching:|personal train', $options: 'i' } } },
              { bookingId: { $not: { $regex: '^BKG-(GYM|TR)', $options: 'i' } } }
            ]
          }
        ]
      };
      if (query.$and) {
        query.$and.push(sportsFilter);
      } else if (query.$or) {
        query.$and = [{ $or: query.$or }, sportsFilter];
        delete query.$or;
      } else {
        query.$or = sportsFilter.$or;
      }
    } else if (filterCat === 'fitness') {
      const fitnessFilter = {
        $or: [
          { category: 'fitness' },
          { activity: { $regex: '1-on-1|coaching|trainer|personal train|pt session|strength floor|gym|workout|zumba|yoga|crossfit', $options: 'i' } },
          { bookingId: { $regex: '^BKG-(GYM|TR)', $options: 'i' } }
        ]
      };
      if (query.$and) {
        query.$and.push(fitnessFilter);
      } else if (query.$or) {
        query.$and = [{ $or: query.$or }, fitnessFilter];
        delete query.$or;
      } else {
        query.$or = fitnessFilter.$or;
      }
    }`;

const newBlock = `    const filterCat = (req.query.category || req.query.discipline || '').toLowerCase();
    if (filterCat === 'sports') {
      const sportsFilter = {
        $and: [
          { category: { $nin: ['fitness', 'gym'] } },
          { discipline: { $nin: ['fitness', 'gym'] } },
          {
            $or: [
              { category: 'sports' },
              { discipline: 'sports' },
              { bookingId: { $regex: '^BKG-SP-', $options: 'i' } },
              { activity: { $regex: 'cricket|football|badminton|tennis|basketball|pickleball|turf|court|swimming|table tennis|arena', $options: 'i' } },
              { facilityCourt: { $regex: 'cricket|football|badminton|tennis|basketball|pickleball|turf|court|swimming|table tennis|arena', $options: 'i' } }
            ]
          },
          { activity: { $not: { $regex: '1-on-1|personal train|strength floor|zumba|yoga|crossfit', $options: 'i' } } },
          { bookingId: { $not: { $regex: '^BKG-(GYM|TR)|BK-(TRN|MBR)', $options: 'i' } } }
        ]
      };
      if (query.$and) {
        query.$and.push(sportsFilter);
      } else if (query.$or) {
        query.$and = [{ $or: query.$or }, sportsFilter];
        delete query.$or;
      } else {
        query.$and = [sportsFilter];
      }
    } else if (filterCat === 'fitness' || filterCat === 'gym') {
      const fitnessFilter = {
        $and: [
          { category: { $ne: 'sports' } },
          { discipline: { $ne: 'sports' } },
          {
            $or: [
              { category: { $in: ['fitness', 'gym'] } },
              { discipline: { $in: ['fitness', 'gym'] } },
              { bookingId: { $regex: '^BKG-(GYM|TR)|BK-(TRN|MBR)', $options: 'i' } },
              { activity: { $regex: '1-on-1|coaching|trainer|personal train|pt session|strength floor|gym|workout|zumba|yoga|crossfit|floor access|pass', $options: 'i' } }
            ]
          },
          { bookingId: { $not: { $regex: '^BKG-SP-', $options: 'i' } } },
          { activity: { $not: { $regex: 'cricket|football|badminton court|tennis court|basketball court|pickleball|swimming pool|table tennis', $options: 'i' } } }
        ]
      };
      if (query.$and) {
        query.$and.push(fitnessFilter);
      } else if (query.$or) {
        query.$and = [{ $or: query.$or }, fitnessFilter];
        delete query.$or;
      } else {
        query.$and = [fitnessFilter];
      }
    }`;

// Normalize line endings for replacement
const normalize = str => str.replace(/\r\n/g, '\n');

if (normalize(content).includes(normalize(oldBlock))) {
  // Replace using normalized string
  const normalizedContent = normalize(content);
  const updatedContent = normalizedContent.replace(normalize(oldBlock), normalize(newBlock));
  fs.writeFileSync(filePath, updatedContent);
  console.log('Successfully updated server/src/controllers/adminController.js with strict category filters');
} else {
  console.error('Could not find oldBlock in adminController.js');
}

