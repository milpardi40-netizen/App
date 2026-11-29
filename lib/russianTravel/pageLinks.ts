/** Manually cross-checked against reviewed per-page topics, not pedagogical order.
 * Cross-chapter links are intentional. Links are TOPICAL, never per-word claims.
 * Printed 224 is absent. Historical map p140 is linked for exclusion/context only.
 */
const links = `
11-12:alphabet
13-14:courtesy,questions,repair,needs
15-17:sounds
18:nature
19:courtesy
20:courtesy,meet
21:questions
22:repair
23:repair,needs
24:needs,location
25-26:quantity,location
27:location
28:location,nature
29-30:nature
31-32:weather
33-35:border
36:baggage
37:money
38:booking
39:driving
40-41:taxi
42-43:booking,checkin
44-45:checkin,hotel-help
46-47:hotel-help,hotel-services
48:hair
49:checkin,hotel-services,bill
50:hotel-services,needs
51:cafe,time
52-53:cafe
54:diet,quantity
55:breakfast
56-59:menu
60-61:menu,grocery
62-63:drinks
64:diet
65:bill
66-67:picnic,grocery
68:social,grammar-verbs
69-70:numbers,household
71:calendar,weather
72:baggage
73:baggage,transit
74-78:rail
79-80:transit
81:driving
82:breakdown
83:directions
84:driving
85-86:breakdown
87:driving,safety
88-91:sights
92:sights,nature
93-94:culture
95-97:sport
98-100:social
101:weather
102-103:social
104:sport
105-108:shopping
109:shopping,quantity
110-112:shopping
113-114:personal,pharmacy
115-116:personal
117-118:books-photo
119-120:repairs,household
121-122:books-photo
123:household
124:household,picnic
125:clothes
126:clothes,shoes
127-130:clothes
131:shoes,repairs
132:shoes,repairs,grocery
133:grocery,numbers
134:care,personal
135:personal
136:culture,books-photo
137:shopping
138:nature
139:household,books-photo
140:countries
141-142:body
143-145:money
146:money,books-photo
147-149:post
150-152:phone
153-154:doctor
155-156:body
157-160:symptoms
161:doctor,care
162:pharmacy
163:care
164:dentist,care
165-168:family-work
169-170:countries
171-174:numbers
175:numbers,calendar
176:calendar
177:calendar,time
178-179:calendar
180:time
181-182:dictionary
183-184:safety,location
185:safety,nature
186:social
187:clothes
188:shoes
189-191:grammar-gender
192:grammar-gender,grammar-cases
193-194:grammar-gender
195:grammar-verbs
196:grammar-verbs,shoes
197-223:dictionary
225-240:guide
`;
export const TRAVEL_PAGE_LINKS: Readonly<Record<number, readonly string[]>> = Object.fromEntries(
  links.trim().split('\n').flatMap(row => {
    const [range, ids] = row.split(':'); const [start, end = start] = range.split('-').map(Number);
    return Array.from({ length: end - start + 1 }, (_, i) => [start + i, ids.split(',').map(id => `rt-${id}`)]);
  }),
);
export function travelSourcePages(id: string): number[] {
  return Object.entries(TRAVEL_PAGE_LINKS).filter(([, ids]) => ids.includes(id)).map(([page]) => Number(page)).sort((a, b) => a - b);
}
export function travelPageLabel(pages: readonly number[]): string {
  const ranges: string[] = [];
  for (let i = 0; i < pages.length; i++) {
    const start = pages[i]; let end = start;
    while (pages[i + 1] === end + 1) end = pages[++i];
    ranges.push(start === end ? String(start) : `${start}–${end}`);
  }
  return ranges.join('، ');
}
