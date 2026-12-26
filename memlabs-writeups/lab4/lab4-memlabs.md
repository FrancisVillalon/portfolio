---
title: Lab 4 - Obsession
parent: MemLabs
nav_order: 4
---

#volatility2

# Challenge Description

My system was recently compromised. The Hacker stole a lot of information but he also deleted a very important file of mine. I have no idea on how to recover it. The only evidence we have, at this point of time is this memory dump. Please help me.

**Note**: This challenge is composed of only 1 flag.

The flag format for this lab is: **inctf{s0me_l33t_Str1ng}**

**Challenge file**: [MemLabs_Lab4](https://mega.nz/#!Tx41jC5K!ifdu9DUair0sHncj5QWImJovfxixcAY-gt72mCXmYrE)

# Initial Thoughts

- Deleted a very important file of his maybe we can look at the MFT 

# Finding Flag

![](images/image-77.webp){: width="1692" height="327" decoding="async"}

Standard first few steps, get image, run pslist
![](images/image-78.webp){: width="1233" height="899" loading="lazy" decoding="async"}

StikyNot.exe looks suspect we should investigate that but before that lets try running cmdline to see if we can get anything interesting.

![](images/image-79.webp){: width="1697" height="494" loading="lazy" decoding="async"}

Nothing that immediately stands out to me, lets have a look at consoles

![](images/image-80.webp){: width="1022" height="609" loading="lazy" decoding="async"}


Again nothing of note lets look at the handles of StikyNot.exe, in particular the files.

![](images/image-81.webp){: width="1698" height="323" loading="lazy" decoding="async"}

It accessed StickyNotes.snt of user SlimShady, lets try dumping that file and seeing what type of information we can get.

![](images/image-82.webp){: width="1451" height="178" loading="lazy" decoding="async"}

![](images/image-83.webp){: width="1347" height="44" loading="lazy" decoding="async"}

Lets dump it and view it with a hex editor
![](images/image-84.webp){: width="1448" height="467" loading="lazy" decoding="async"}

This does not end up giving us any interesting it just says that the clipboard plugin will not give us the flag.

![](images/image-85.webp){: width="844" height="179" loading="lazy" decoding="async"}

Lets try dumping the entire process instead

![](images/image-86.webp){: width="1279" height="101" loading="lazy" decoding="async"}

Lets start with doing a strings of the process

![](images/image-87.webp){: width="781" height="45" loading="lazy" decoding="async"}

Lets try some keywords like secret, password, flag or inctf and see what we get back

Grepping for secret gets us an interesting hint, theres a secret.txt file sitting on `eminem\Desktop`

![](images/image-88.webp){: width="941" height="593" loading="lazy" decoding="async"}

Nothing really interesting when grepping for password, flag or inctf. Lets follow up on the secrets.txt shown above.
Lets try doing a filescan grepping for all files with `eminem\Desktop` , maybe there are other files sitting on the desktop

![](images/image-89.webp){: width="1282" height="332" loading="lazy" decoding="async"}

This is really interesting, there are 2 images sitting on desktop but no sign of the secrets.txt.
Even grepping for "secrets" directly yields no file.
It is likely this file was deleted.
Lets check the mft for this file in particular.

![](images/image-90.webp){: width="1686" height="884" loading="lazy" decoding="async"}

We can only find the lnk file for it. Lets try searching the recycling bin

![](images/image-91.webp){: width="1370" height="106" loading="lazy" decoding="async"}

Nothing of note which is strange.
I will pivot to investigating the two image files instead

![](images/image-92.webp){: width="797" height="45" loading="lazy" decoding="async"}

Lets first dump these files

![](images/image-93.webp){: width="1376" height="299" loading="lazy" decoding="async"}

![](images/image-94.webp){: width="225" height="156" loading="lazy" decoding="async"}

galf.jpeg looks like an image of the joker, its in jpeg so it is possible there maybe some information hidden using steg techniques in this file.
Screenshot1.png shows a google search webpage. However, there have been no clues found so far that would pertain to a possible passcode for stego in galf.jpeg. Looking at the hex values of both files does not yield anything useful either. Additionally, we never could find the secrets.txt file that existed on `eminem\desktop`. 

Lets instead revisit the strings output for the stikynot.exe process. There was another user on the desktop which was `slimshady` lets try grepping for `slimshady` in the strings output.

![](images/image-95.webp){: width="1191" height="342" loading="lazy" decoding="async"}

This was another important.txt sitting on the desktop of slimshady.
However trying to dump it causes no file to be created

![](images/image-96.webp){: width="1719" height="350" loading="lazy" decoding="async"}

Lets try looking at the mftparser instead to see if we can see the data 

![](images/image-97.webp){: width="1690" height="1276" loading="lazy" decoding="async"}

This actually reveals the flag which is `inctf{1_is_n0t_EQu4l_7o_2_bUt_th1s_d0s3nt_m4ke_s3ns3}`.
It seems like the other artifacts we found were red herrings.

# Submission

![](images/image-98.webp){: width="1161" height="680" loading="lazy" decoding="async"}