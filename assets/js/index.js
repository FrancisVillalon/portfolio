---
layout: null
---
{%- comment -%} One entry per page for the lists, filters and related pages. {%- endcomment -%}
{%- assign all = site.pages | where_exp: "x", "x.title" -%}
window.IDX=[
{%- for x in all -%}
{%- assign dir = x.path | split: "/" | first -%}
{%- assign skip = false -%}
{%- unless site.data.platforms[dir] -%}{%- assign skip = true -%}{%- endunless -%}
{%- if x.has_children and x.path != "cybersecurity-home-lab/index.md" -%}{%- assign skip = true -%}{%- endif -%}
{%- if x.incident and x.stage_order != 1 -%}{%- assign skip = true -%}{%- endif -%}
{%- if skip -%}{%- continue -%}{%- endif -%}
{%- if x.incident -%}
  {%- assign stages = all | where: "incident", x.incident | sort: "stage_order" -%}
  {%- assign tools = "|" -%}{%- assign tags = "|" -%}
  {%- for y in stages -%}{%- include meta.html p=y -%}{%- assign tools = tools | append: m_tools -%}{%- assign tags = tags | append: m_tags -%}{%- endfor -%}
{%- endif -%}
{%- include meta.html p=x -%}
{%- unless x.incident -%}{%- assign tools = m_tools -%}{%- assign tags = m_tags -%}{%- endunless -%}
{%- assign tools = tools | split: "|" | uniq -%}{%- assign tags = tags | split: "|" | uniq -%}
{%- assign date = x.incident_date | default: x.date -%}
{"t":{{ m_title | jsonify }},"u":{{ x.url | relative_url | jsonify }},"s":{{ m_sec | jsonify }},"b":{{ m_sub | jsonify }},"m":{{ m_sum | jsonify }},"k":{{ tools | jsonify }},"g":{{ tags | jsonify }},"f":{{ x.difficulty | default: "" | jsonify }},"d":"{% if date %}{{ date | date: '%Y-%m-%d' }}{% endif %}","o":{{ x.nav_order | default: 0 }}
{%- if m_lab %},"lab":1,"ref":[{% assign file = x.path | split: "/" | last | replace: ".md", ".html" %}{% assign file2 = file | replace: " ", "%20" %}{% assign sep = "" %}{% for y in all %}{% assign yd = y.path | split: "/" | first %}{% assign hit = false %}{% if y.content contains file or y.content contains file2 %}{% assign hit = true %}{% endif %}{% if x.incident and y.incident == x.incident %}{% assign hit = false %}{% endif %}{% if hit and yd == dir and y.path != x.path and y.path != "cybersecurity-home-lab/infrastructure/index.md" and file != "index.html" %}{{ sep }}{{ y.url | relative_url | jsonify }}{% assign sep = "," %}{% endif %}{% endfor %}]{% endif -%}
{%- if m_pf.series %},"ser":1{% endif -%}
{%- if x.incident %},"n":{{ x.incident }},"st":{{ x.incident_status | jsonify }},"tg":{{ x.target | jsonify }},"tc":{{ x.tactics | join: ", " | jsonify }},"p":[{% for y in stages %}{"n":{{ y.stage | jsonify }},"u":{{ y.url | relative_url | jsonify }}}{% unless forloop.last %},{% endunless %}{% endfor %}]{% endif -%}
},
{%- endfor -%}
];
window.PINNED={{ site.pinned | jsonify }};
