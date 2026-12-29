//Created by Robert Hamilton
//Creates a clipping path for bleed around a selected path.

if (app.documents.length > 0) {
	var doc = app.activeDocument;
	if (doc.selection.length > 0) {
	try {	
		// Create empty dialog window
		var theDialogBox = new Window('dialog', 'Bleed Dieline');
		theDialogBox.frameLocation = [700,200];
		theDialogBox.size = [305,85];
		//LTRB
		theDialogBox.intro = theDialogBox.add('statictext', [20,0,310,40] );
		theDialogBox.intro.text = 'Select the desired bleed amount:';

		theDialogBox.bleedsel = theDialogBox.add('dropdownlist', [210,10,290,30] );
		theDialogBox.bleedsel.add('item', '1/16 inch');
		theDialogBox.bleedsel.add('item', '1/8 inch');
		theDialogBox.bleedsel.selection = theDialogBox.bleedsel.add('item', '1/4 inch');
		theDialogBox.bleedsel.add('item', '1/2 inch');

		theDialogBox.cncl = theDialogBox.add('button', [20,40,100,70], 'Cancel');
		theDialogBox.btn = theDialogBox.add('button', [150,40,290,70], 'Create Bleed Path');
		//
		//theDialogBox.btn.onClick = function() {theDialogBox.hide(); startBleedDie(theDialogBox.bleedsel.selection.text);}
		theDialogBox.btn.onClick = function() {startBleedDie(theDialogBox.bleedsel.selection.text);}
		theDialogBox.show();


	}
	catch (e) {	
		alert ('Something went wrong: ' + e);	
		//alert ('No Thru-cut was found in the document!');	
	}
	} else {
		alert ('Please select a path before running the script.');
	}
} else { // No active document
	alert('No document is open. \nPlease open a document.');
}
function startBleedDie(theBleed) {
		theDialogBox.close();
		var useBleed = 36;
		switch(theBleed) {
			case '1/16 inch':
				useBleed = 9;
				break;
			case '1/8 inch':
				useBleed = 18;
				break;
			case '1/4 inch':
				useBleed = 36;
				break;
			case '1/2 inch':
				useBleed = 72;
				break;
		}

		try {	
			app.executeMenuCommand("ungroup");
			app.executeMenuCommand("ungroup");
			app.executeMenuCommand("ungroup");
		}
		catch (e) {	
		}
		try {	
			app.executeMenuCommand("noCompoundPath");
		}
		catch (e) {	
		}

		//alert (useBleed);
		//selectDieline('Thru-cut')
		app.redraw();
		duplicateSelection("DieOrig", 88.4, 77.01, 0, 0);
		selectDieline('DieOrig')
		duplicateSelection("DieBleed", 88.4, 77.01, 0, 0);
		app.redraw();

		//expand path for bleed
		var sel = doc.selection;
		var selen = sel.length;
		for (i=(selen-1); i>=0; i--) {
			setPathStyle(sel[i], useBleed);
		}
		app.redraw();
		selectDieline('DieBleed')
		app.redraw();

		app.executeMenuCommand("group");
		app.executeMenuCommand("Live Outline Stroke");
		app.executeMenuCommand("expandStyle");
		//app.executeMenuCommand("Expand3");
		app.redraw();

		app.executeMenuCommand("group");
		app.executeMenuCommand("Live Pathfinder Add");
		app.redraw();
		app.executeMenuCommand("expandStyle");
		app.redraw();
		app.executeMenuCommand("ungroup");
		app.executeMenuCommand("noCompoundPath");
		strokeColor("DieBleed");

		app.executeMenuCommand("group");
		app.executeMenuCommand("Live Pathfinder Exclude");
		app.redraw();
		app.executeMenuCommand("expandStyle");

		app.executeMenuCommand("deselectall");
		reStrokeColor("DieOrig", "DieBleed");
		app.executeMenuCommand("group");
		app.executeMenuCommand("Live Pathfinder Exclude");
		app.redraw();
		app.executeMenuCommand("expandStyle");
		app.executeMenuCommand("deselectall");
		app.redraw();
		selectDieline("DieBleed");
		
		//combine original path with expanded path
		app.executeMenuCommand("group");
		app.executeMenuCommand("Live Pathfinder Add");
		app.redraw();
		app.executeMenuCommand("expandStyle");
		app.redraw();
		selectDieline("DieBleed");
		app.executeMenuCommand("ungroup");
		app.redraw();

		//make one composite path - not working
		//alert (doc.selection.length);
		if (doc.selection.length > 1) {
			app.executeMenuCommand("compoundPath");
			/*
			//Puts you right back where you started.
			app.executeMenuCommand("noCompoundPath");
			app.redraw();
			app.executeMenuCommand("group");
			app.redraw();
			app.executeMenuCommand("Live Pathfinder Exclude");
			app.redraw();
			app.executeMenuCommand("expandStyle");
			app.redraw();
			*/
		}

		//app.executeMenuCommand("deselectall");
		//app.executeMenuCommand("Live Pathfinder Exclude");
		//app.redraw();
		//app.executeMenuCommand("Live Pathfinder Add");
		//app.redraw();
		//app.executeMenuCommand("expandStyle");
		//app.redraw();
		//alert ('Press OK!');
		///app.executeMenuCommand("noCompoundPath");
		///app.redraw();
		///app.executeMenuCommand("group");
		///app.executeMenuCommand("Live Pathfinder Add");
		//app.executeMenuCommand("expandStyle");
}

function selectDieline(theSwatch) {
		var doc = app.activeDocument;
		doc.defaultStrokeColor = app.activeDocument.swatches[theSwatch].color;
		app.executeMenuCommand("Find Stroke Color menu item"); 
}
function copyToFront() {
		app.executeMenuCommand("copy"); 
		app.executeMenuCommand("pasteFront"); 
}
function strokeColor(theColor) {
	var doc = app.activeDocument;
	var sel = doc.selection;
	var selen = sel.length;
	var pgItem = sel[0];
	app.executeMenuCommand("deselectall");
	redraw();
	for (i=0; i<selen; i++) {
		//alert ('Path ' + i);
		pgItem = sel[i];
		path.strokeWidth = 1;
		pgItem.strokeColor = doc.swatches.getByName(theColor).color;
		pgItem.strokeOverprint = true;
		pgItem.selected = true;
	}
	redraw();
}
function reStrokeColor(origColor, newColor) {
	var doc = app.activeDocument;
	var origLayer = doc.layers[origColor];
	var destinationLayer = doc.layers[newColor];
	selectDieline("DieOrig");
	redraw();
	var sel = doc.selection;
	var selen = sel.length;
	var pgItem = sel[0];
	app.executeMenuCommand("deselectall");
	redraw();
	for (i=0; i<selen; i++) {
		pgItem = sel[i].duplicate();
		//pgItem.resize (scale, scale, true, true, true, true, scale, Transformation.CENTER)
		pgItem.move(destinationLayer, ElementPlacement.PLACEATEND);
		pgItem.strokeColor = doc.swatches.getByName(newColor).color;
		pgItem.strokeOverprint = true;
		pgItem.selected = true;
	}
	origLayer.remove();
	redraw();
}
function duplicateSelection(theLayer, c, m, y, k) {
	//var scale=100;
	addSpotLayer(theLayer, c, m, y, k);
	var doc = app.activeDocument;
	var destinationLayer = doc.layers[theLayer];
	var sel = doc.selection;
	var selen = sel.length;
	var pgItem = sel[0];
	app.executeMenuCommand("deselectall");
	redraw();
	for (i=0; i<selen; i++) {
		pgItem = sel[i].duplicate();
		//pgItem.resize (scale, scale, true, true, true, true, scale, Transformation.CENTER)
		pgItem.move(destinationLayer, ElementPlacement.PLACEATEND);
		pgItem.strokeColor = doc.swatches.getByName(theLayer).color;
		pgItem.strokeOverprint = true;
		pgItem.selected = true;
	}
	redraw();
}
function addSpotLayer(theName, c, m, y, k) {	
	try {	
		theLayer = app.activeDocument.layers.getByName(theName); // if layer exists....
	}
	catch (e) {	
		var newLayer = app.activeDocument.layers.add();	
		newLayer.name = theName;	
	}
	try {	
		theSwatch = app.activeDocument.swatches[theName]; // if swatch exists....	
	}	
	catch (e) {	
		var newSpot = app.activeDocument.spots.add();	
		newSpot.name = theName;	
		var newColor = new CMYKColor();	
		newColor.cyan = c;	
		newColor.magenta = m;	
		newColor.yellow = y;	
		newColor.black = k;	
		newSpot.colorType = ColorModel.SPOT;	
		newSpot.color = newColor;	
		var newSpotColor = new SpotColor();	
		newSpotColor.spot = newSpot;	
	}
	redraw();
}	
function addSpot(theName, c, m, y, k) {	
		try {	
				theSwatch = app.activeDocument.swatches[theName]; // if swatch exists....	
				//addSpot (name+='1', c, m, y, k); // ...add 1 to swatch name	
		}	
		catch (e) {	
				var newSpot = app.activeDocument.spots.add();	
				newSpot.name = theName;	
				var newColor = new CMYKColor();	
				newColor.cyan = c;	
				newColor.magenta = m;	
				newColor.yellow = y;	
				newColor.black = k;	
				newSpot.colorType = ColorModel.SPOT;	
				newSpot.color = newColor;	
				var newSpotColor = new SpotColor();	
				newSpotColor.spot = newSpot;	
		}	
}	
function setPathStyle(path, curBleed) {
	path.strokeCap = StrokeCap.ROUNDENDCAP;
	path.strokeJoin = StrokeJoin.ROUNDENDJOIN;
	path.strokeWidth = (curBleed);
	return path;
}
