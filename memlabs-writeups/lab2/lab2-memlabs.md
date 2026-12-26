---
title: Lab 2 - A New World
parent: MemLabs
nav_order: 2
---

#volatility2 #keepassxc

#  Challenge description

One of the clients of our company, lost the access to his system due to an unknown error. He is supposedly a very popular "environmental" activist. As a part of the investigation, he told us that his go to applications are browsers, his password managers etc. We hope that you can dig into this memory dump and find his important stuff and give it back to us.

**Note**: This challenge is composed of 3 flags.

# Initial Thoughts
- Weird emphasis on environmental in challenge description, should investigate environment variables
- Go to applications are browsers and password managers, heavily hints at inspecting how user interacts with the browser
- Need to determine what important stuff actually means here, might be a file

# Environmentalist

![](images/image-30.webp){: width="1221" height="417" decoding="async"}

The client was an "environmentalist" which maybe hints at environment variables lets inspect it

![](images/image-31.webp){: width="1703" height="417" loading="lazy" decoding="async"}

Scrolling down we find something interesting 

![](images/image-32.webp){: width="1405" height="95" loading="lazy" decoding="async"}

A path where there seems to be a base64 encoded string in it. 

```
ZmxhZ3t3M2xjMG0zX1QwXyRUNGczXyFfT2ZfTDRCXzJ9
```

Lets decode it and see what it says.

![](images/image-33.webp){: width="866" height="110" loading="lazy" decoding="async"}

This gets us the first flag
```
flag 1 : flag{w3lc0m3_T0_$T4g3_!_Of_L4B_2}
```

---

# Chrome

`As a part of the investigation, he told us that his go to applications are browsers`

Lets investigate the browsers. We first list the processes and see which browsers he uses.

![](images/image-38.webp){: width="1708" height="197" loading="lazy" decoding="async"}

Seems like the client primarily uses chrome lets memdump all the chrome processes

![](images/image-39.webp){: width="1708" height="308" loading="lazy" decoding="async"}

Lets do a strings on one of the memory dumps for example 2296.dmp then try to see what urls he typed

![](images/image-40.webp){: width="581" height="43" loading="lazy" decoding="async"}

Then grep for http and https

![](images/image-41.webp){: width="777" height="59" loading="lazy" decoding="async"}

![](images/image-42.webp){: width="1078" height="1009" loading="lazy" decoding="async"}

Seems like the client downloaded something from mega.nz, lets try opening this link and see what it gets us

![](images/image-43.webp){: width="1558" height="440" loading="lazy" decoding="async"}

The mega link leads to a zip file called Important.zip lets download this. The file is also apparently related to MemLabs_Lab2_Stage3.

Lets see the xxd output and file output to see what type of file this is and if any information was hidden in the header.

![](images/image-44.webp){: width="1036" height="379" loading="lazy" decoding="async"}

Looks like a normal zip file, lets unzip it and see whats inside. This unzips into another zip file.
Lets again see the xxd output of important.zip. 
![](images/image-45.webp){: width="777" height="244" loading="lazy" decoding="async"}

At the bottom it states the password is SHA1(stage3 flag from lab-1) and the password is lowercase.
Attempting to unzip it reaffirms this.

![](images/image-46.webp){: width="810" height="154" loading="lazy" decoding="async"}

The stage 3 flag from lab1 was  `flag{w3ll_3rd_stage_was_easy}` . Lets get the password and unzip the file.

![](images/image-47.webp){: width="1580" height="487" loading="lazy" decoding="async"}
![](images/image-48.webp){: width="772" height="126" loading="lazy" decoding="async"}

It unzips into an image, the image being the following,
![](images/image-49.webp){: width="984" height="730" loading="lazy" decoding="async"}

Therefore, the flag we get is
```
flag 3 : flag{oK_So_Now_St4g3_3_is_DoNE!!}
```

---
# Keepass

`his password managers etc.`

Lets check cmdline to see if there is anything interesting

![](images/image-34.webp){: width="936" height="76" loading="lazy" decoding="async"}

![](images/image-35.webp){: width="1714" height="1098" loading="lazy" decoding="async"}

Few things that immediately stand out to me are the following

![](images/image-36.webp){: width="1172" height="74" loading="lazy" decoding="async"}

![](images/image-37.webp){: width="906" height="83" loading="lazy" decoding="async"}

This is really weird because under normal circumstances you will not be able to open the Hidden.kdbx file with notepad so why was there an attempt to do so. 

Lets find the file offset for hidden.kdbx and then dump the file.

![](images/image-50.webp){: width="1743" height="236" loading="lazy" decoding="async"}

Lets try to memdump the keepass and do strings on it, maybe we can find something interesting about the hidden file or any other clues

![](images/image-51.webp){: width="1565" height="651" loading="lazy" decoding="async"}

Lets do a strings on 3008.dmp and  then search for some keywords starting with "pass"

![](images/image-54.webp){: width="1120" height="467" loading="lazy" decoding="async"}


![](images/image-55.webp){: width="959" height="610" loading="lazy" decoding="async"}

Theres an image called Password.png lets try to dump that and open it.

![](images/image-56.webp){: width="1746" height="927" loading="lazy" decoding="async"}

Then opening it we get

![](images/image-57.webp){: width="959" height="1340" loading="lazy" decoding="async"}

So this tells us the password is `P4SSw0rd_123`.

We then install keepassxc on ubuntu wsl, my working environment then try to open this database using the password.
![](images/image-58.webp){: width="1360" height="826" loading="lazy" decoding="async"}

If we go to general we see a few fake entries 

![](images/image-59.webp){: width="1342" height="825" loading="lazy" decoding="async"}

However,  if we go to the recycle bin we will find the actual flag 
![](images/image-60.webp){: width="1350" height="830" loading="lazy" decoding="async"}

So the 2nd flag in the challenge is 
```
flag 2 : flag{w0w_th1s_1s_Th3_SeC0nD_ST4g3_!!}
```


Together we have found all 3 flags which are
```
flag 1 : flag{w3lc0m3_T0_$T4g3_!_Of_L4B_2}
flag 2 : flag{w0w_th1s_1s_Th3_SeC0nD_ST4g3_!!}
flag 3 : flag{oK_So_Now_St4g3_3_is_DoNE!!}
```

# Submission

![](images/image-61.webp){: width="993" height="794" loading="lazy" decoding="async"}